import os
from pathlib import Path
from google.oauth2 import service_account
from googleapiclient.discovery import build
from dotenv import load_dotenv

load_dotenv()

SCOPES = ["https://www.googleapis.com/auth/calendar"]
CALENDAR_ID = os.getenv("GOOGLE_CALENDAR_ID", "primary")

# Get the directory where this script is located
BACKEND_DIR = Path(__file__).parent

# Try to find credentials file
CREDENTIALS_FILE = None
for filename in ["credentials.json", "service_account.json"]:
    credentials_path = BACKEND_DIR / filename
    if credentials_path.exists():
        CREDENTIALS_FILE = str(credentials_path)
        break

if not CREDENTIALS_FILE:
    print("=" * 60)
    print("ERROR: Google Calendar credentials file not found")
    print("=" * 60)
    print(f"\nExpected one of these files in: {BACKEND_DIR}")
    print("  - credentials.json")
    print("  - service_account.json")
    print("\nTo set up Google Calendar:")
    print("1. Go to Google Cloud Console (console.cloud.google.com)")
    print("2. Create a service account or use an existing one")
    print("3. Enable the Google Calendar API")
    print("4. Download the JSON key file")
    print("5. Rename it to 'credentials.json' or 'service_account.json'")
    print("6. Place it in this directory:", BACKEND_DIR)
    print("\nThe agent will continue without calendar functionality.")
    print("=" * 60)
    service = None
else:
    try:
        credentials = service_account.Credentials.from_service_account_file(
            CREDENTIALS_FILE,
            scopes=SCOPES,
        )
        service = build("calendar", "v3", credentials=credentials)
        print(f"[+] Google Calendar initialized with: {Path(CREDENTIALS_FILE).name}")
    except Exception as e:
        print(f"[-] Failed to initialize Google Calendar: {e}")
        print("The agent will continue without calendar functionality.")
        service = None


async def create_booking(start_time, end_time, name, email):
    """Book an appointment on Google Calendar.
    
    Returns:
        str: Event link if successful, None if calendar not available
    """
    if not service:
        print("Calendar service not available - cannot book appointment")
        return None
    
    try:
        # Note: Service accounts cannot invite attendees without Domain-Wide Delegation.
        # We'll create the event without attendees for now to avoid a 403 error.
        event = {
            "summary": f"Appointment with {name}",
            "description": f"Booked for {name} ({email})",
            "start": {
                "dateTime": start_time,
                "timeZone": "UTC",
            },
            "end": {
                "dateTime": end_time,
                "timeZone": "UTC",
            },
        }

        created_event = (
            service.events()
            .insert(
                calendarId=CALENDAR_ID,
                body=event,
                # sendUpdates="all", # Omitted since no attendees
            )
            .execute()
        )

        print(f"[+] Appointment booked for {name} at {start_time}")
        return created_event.get("htmlLink")
    except Exception as e:
        print(f"[-] Failed to book appointment: {e}")
        return None
