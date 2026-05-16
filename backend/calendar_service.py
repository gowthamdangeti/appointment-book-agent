import os
from datetime import datetime, timedelta
import pytz
from googleapiclient.discovery import build
from google.oauth2 import service_account
from dotenv import load_dotenv

load_dotenv()

SCOPES = ["https://www.googleapis.com/auth/calendar"]
SERVICE_ACCOUNT_FILE = os.getenv("CALENDAR_CREDENTIALS_FILE", os.getenv("GOOGLE_SERVICE_ACCOUNT_FILE", "credentials.json"))
CALENDAR_ID = os.getenv("GOOGLE_CALENDAR_ID", "primary")
TIMEZONE = os.getenv("TIMEZONE", "UTC")


def _get_service():
    creds = service_account.Credentials.from_service_account_file(
        SERVICE_ACCOUNT_FILE, scopes=SCOPES
    )
    return build("calendar", "v3", credentials=creds)


def check_availability(date_str: str, start_hour: int = 9, end_hour: int = 18, slot_duration_minutes: int = 30) -> dict:
    """
    Check available time slots for a given date.

    Args:
        date_str: Date in YYYY-MM-DD format
        start_hour: Start of working hours (24h)
        end_hour: End of working hours (24h)
        slot_duration_minutes: Duration of each slot in minutes

    Returns:
        dict with 'available_slots' list and 'date'
    """
    try:
        tz = pytz.timezone(TIMEZONE)
        date = datetime.strptime(date_str, "%Y-%m-%d")
        day_start = tz.localize(date.replace(hour=start_hour, minute=0, second=0))
        day_end = tz.localize(date.replace(hour=end_hour, minute=0, second=0))

        service = _get_service()
        events_result = service.events().list(
            calendarId=CALENDAR_ID,
            timeMin=day_start.isoformat(),
            timeMax=day_end.isoformat(),
            singleEvents=True,
            orderBy="startTime",
        ).execute()

        existing_events = events_result.get("items", [])
        booked_ranges = []
        for event in existing_events:
            start = event["start"].get("dateTime")
            end = event["end"].get("dateTime")
            if start and end:
                booked_ranges.append((
                    datetime.fromisoformat(start).astimezone(tz),
                    datetime.fromisoformat(end).astimezone(tz),
                ))

        available_slots = []
        current = day_start
        while current + timedelta(minutes=slot_duration_minutes) <= day_end:
            slot_end = current + timedelta(minutes=slot_duration_minutes)
            is_free = all(
                slot_end <= b_start or current >= b_end
                for b_start, b_end in booked_ranges
            )
            if is_free:
                available_slots.append(current.strftime("%I:%M %p"))
            current = slot_end

        return {
            "date": date_str,
            "available_slots": available_slots,
            "timezone": TIMEZONE,
        }
    except Exception as e:
        return {"error": str(e), "date": date_str, "available_slots": []}


def book_appointment(
    date_str: str,
    time_str: str,
    attendee_name: str,
    attendee_email: str,
    purpose: str,
    duration_minutes: int = 30,
) -> dict:
    """
    Book an appointment on Google Calendar.

    Args:
        date_str: Date in YYYY-MM-DD format
        time_str: Time in HH:MM (24h) or HH:MM AM/PM format
        attendee_name: Name of the person booking
        attendee_email: Email of the attendee
        purpose: Reason / title for the appointment
        duration_minutes: Duration in minutes

    Returns:
        dict with booking confirmation details
    """
    try:
        tz = pytz.timezone(TIMEZONE)

        for fmt in ("%I:%M %p", "%H:%M", "%I:%M%p"):
            try:
                time_obj = datetime.strptime(time_str.strip().upper(), fmt.upper())
                break
            except ValueError:
                continue
        else:
            return {"error": f"Could not parse time: {time_str}"}

        date = datetime.strptime(date_str, "%Y-%m-%d")
        start_dt = tz.localize(date.replace(
            hour=time_obj.hour, minute=time_obj.minute, second=0
        ))
        end_dt = start_dt + timedelta(minutes=duration_minutes)

        event = {
            "summary": f"{purpose} - {attendee_name}",
            "description": f"Appointment booked via Voice AI Assistant\nPurpose: {purpose}\nAttendee: {attendee_name}",
            "start": {"dateTime": start_dt.isoformat(), "timeZone": TIMEZONE},
            "end": {"dateTime": end_dt.isoformat(), "timeZone": TIMEZONE},
            "attendees": [{"email": attendee_email, "displayName": attendee_name}],
            "reminders": {
                "useDefault": False,
                "overrides": [
                    {"method": "email", "minutes": 24 * 60},
                    {"method": "popup", "minutes": 30},
                ],
            },
        }

        service = _get_service()
        created = service.events().insert(
            calendarId=CALENDAR_ID,
            body=event,
            sendUpdates="all",
        ).execute()

        return {
            "success": True,
            "event_id": created["id"],
            "event_link": created.get("htmlLink", ""),
            "summary": created["summary"],
            "start": start_dt.strftime("%B %d, %Y at %I:%M %p %Z"),
            "end": end_dt.strftime("%I:%M %p %Z"),
            "attendee_name": attendee_name,
            "attendee_email": attendee_email,
        }
    except Exception as e:
        return {"success": False, "error": str(e)}


def get_upcoming_appointments(days_ahead: int = 7) -> dict:
    """
    Fetch upcoming appointments for the next N days.

    Args:
        days_ahead: Number of days to look ahead

    Returns:
        dict with list of upcoming events
    """
    try:
        tz = pytz.timezone(TIMEZONE)
        now = datetime.now(tz)
        future = now + timedelta(days=days_ahead)

        service = _get_service()
        events_result = service.events().list(
            calendarId=CALENDAR_ID,
            timeMin=now.isoformat(),
            timeMax=future.isoformat(),
            singleEvents=True,
            orderBy="startTime",
        ).execute()

        events = events_result.get("items", [])
        appointments = []
        for event in events:
            start = event["start"].get("dateTime", event["start"].get("date"))
            end = event["end"].get("dateTime", event["end"].get("date"))
            appointments.append({
                "id": event["id"],
                "title": event.get("summary", "No Title"),
                "start": start,
                "end": end,
                "description": event.get("description", ""),
            })

        return {"appointments": appointments, "count": len(appointments)}
    except Exception as e:
        return {"error": str(e), "appointments": [], "count": 0}


def cancel_appointment(event_id: str) -> dict:
    """
    Cancel an appointment by event ID.

    Args:
        event_id: Google Calendar event ID

    Returns:
        dict with cancellation status
    """
    try:
        service = _get_service()
        service.events().delete(calendarId=CALENDAR_ID, eventId=event_id).execute()
        return {"success": True, "message": f"Appointment {event_id} has been cancelled."}
    except Exception as e:
        return {"success": False, "error": str(e)}
