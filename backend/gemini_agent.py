import os
import json
import asyncio
from typing import Optional, List, Dict, Any, AsyncGenerator
from datetime import datetime
import pytz
import google.generativeai as genai
from dotenv import load_dotenv
from calendar_service import (
    check_availability,
    book_appointment,
    get_upcoming_appointments,
    cancel_appointment,
)

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not set in environment variables")

TIMEZONE = os.getenv("TIMEZONE", "UTC")

genai.configure(api_key=GEMINI_API_KEY)

_CHECK_AVAILABILITY = genai.protos.FunctionDeclaration(
    name="check_availability",
    description="Check available appointment slots for a specific date. Use this when the user asks about free times or wants to know when they can book.",
    parameters=genai.protos.Schema(
        type=genai.protos.Type.OBJECT,
        properties={
            "date_str": genai.protos.Schema(
                type=genai.protos.Type.STRING,
                description="Date in YYYY-MM-DD format, e.g. '2025-06-15'"
            ),
            "start_hour": genai.protos.Schema(
                type=genai.protos.Type.INTEGER,
                description="Start of working hours in 24h format (default 9)"
            ),
            "end_hour": genai.protos.Schema(
                type=genai.protos.Type.INTEGER,
                description="End of working hours in 24h format (default 18)"
            ),
            "slot_duration_minutes": genai.protos.Schema(
                type=genai.protos.Type.INTEGER,
                description="Duration of each slot in minutes (default 30)"
            ),
        },
        required=["date_str"],
    ),
)

_BOOK_APPOINTMENT = genai.protos.FunctionDeclaration(
    name="book_appointment",
    description="Book an appointment on Google Calendar. Only call this after confirming all details with the user.",
    parameters=genai.protos.Schema(
        type=genai.protos.Type.OBJECT,
        properties={
            "date_str": genai.protos.Schema(
                type=genai.protos.Type.STRING,
                description="Date in YYYY-MM-DD format"
            ),
            "time_str": genai.protos.Schema(
                type=genai.protos.Type.STRING,
                description="Time string, e.g. '02:30 PM' or '14:30'"
            ),
            "attendee_name": genai.protos.Schema(
                type=genai.protos.Type.STRING,
                description="Full name of the person booking the appointment"
            ),
            "attendee_email": genai.protos.Schema(
                type=genai.protos.Type.STRING,
                description="Email address of the attendee for calendar invite"
            ),
            "purpose": genai.protos.Schema(
                type=genai.protos.Type.STRING,
                description="Purpose or reason for the appointment"
            ),
            "duration_minutes": genai.protos.Schema(
                type=genai.protos.Type.INTEGER,
                description="Duration in minutes (default 30)"
            ),
        },
        required=["date_str", "time_str", "attendee_name", "attendee_email", "purpose"],
    ),
)

_GET_UPCOMING = genai.protos.FunctionDeclaration(
    name="get_upcoming_appointments",
    description="Fetch upcoming appointments in the next N days. Use this when the user asks about existing bookings or upcoming schedule.",
    parameters=genai.protos.Schema(
        type=genai.protos.Type.OBJECT,
        properties={
            "days_ahead": genai.protos.Schema(
                type=genai.protos.Type.INTEGER,
                description="Number of days ahead to look (default 7)"
            ),
        },
        required=[],
    ),
)

_CANCEL_APPOINTMENT = genai.protos.FunctionDeclaration(
    name="cancel_appointment",
    description="Cancel an existing appointment using its event ID. Only call after user explicitly confirms cancellation.",
    parameters=genai.protos.Schema(
        type=genai.protos.Type.OBJECT,
        properties={
            "event_id": genai.protos.Schema(
                type=genai.protos.Type.STRING,
                description="Google Calendar event ID to cancel"
            ),
        },
        required=["event_id"],
    ),
)

CALENDAR_TOOLS = genai.protos.Tool(
    function_declarations=[
        _CHECK_AVAILABILITY,
        _BOOK_APPOINTMENT,
        _GET_UPCOMING,
        _CANCEL_APPOINTMENT,
    ]
)

_FUNCTION_MAP = {
    "check_availability": check_availability,
    "book_appointment": book_appointment,
    "get_upcoming_appointments": get_upcoming_appointments,
    "cancel_appointment": cancel_appointment,
}

def _get_system_prompt() -> str:
    tz = pytz.timezone(TIMEZONE)
    now = datetime.now(tz).strftime("%A, %B %d, %Y %I:%M %p %Z")
    return f"""You are a friendly, professional voice AI appointment booking assistant.

Current date and time: {now}
Timezone: {TIMEZONE}

Your capabilities:
- Check available appointment slots on specific dates
- Book appointments on Google Calendar
- View upcoming appointments
- Cancel appointments

Guidelines:
- Be conversational, warm, and concise — your responses will be spoken aloud.
- Always confirm key details (date, time, name, email, purpose) before booking.
- When a user gives a relative date like "tomorrow" or "next Monday", calculate the exact date based on today.
- If asked for availability, always call check_availability first, then present the options clearly.
- After booking, confirm with the event details.
- Keep responses under 3 sentences when possible — they will be read as voice output.
- Never make up available slots — always use the check_availability tool.
- Ask for the attendee's email only when ready to book (keep conversation natural)."""


class VoiceAgent:
    def __init__(self):
        self.model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",
            tools=[CALENDAR_TOOLS],
            system_instruction=_get_system_prompt(),
        )
        self.conversation_history = []
        self.chat = self.model.start_chat(history=[])

    def reset(self):
        """Reset the conversation history."""
        self.conversation_history = []
        self.chat = self.model.start_chat(history=[])

    async def process_streaming(self, message: str) -> AsyncGenerator[str, None]:
        """
        Process user message with streaming response.
        
        Args:
            message: User message text
            
        Returns:
            AsyncGenerator[str]: Complete agent response
        """
        try:
            # Use streaming response from Gemini
            response = self.chat.send_message(message, stream=True)
            
            full_response = ""
            async for chunk in response:
                if chunk.text:
                    full_response += chunk.text
                    # Yield chunks for real-time streaming
                    yield chunk.text
            
            yield None  # Signal completion
            
        except Exception as e:
            print(f"Error in streaming response: {e}")
            yield f"Error processing your request: {str(e)}"

    def process_message(self, user_text: str) -> str:
        """
        Send user text to Gemini, handle function calls, return final text response.
        """
        response = self.chat.send_message(user_text)

        max_iterations = 5
        iteration = 0

        while iteration < max_iterations:
            iteration += 1
            candidate = response.candidates[0]

            function_calls = []
            text_parts = []

            for part in candidate.content.parts:
                if hasattr(part, "function_call") and part.function_call.name:
                    function_calls.append(part.function_call)
                elif hasattr(part, "text") and part.text:
                    text_parts.append(part.text)

            if not function_calls:
                return " ".join(text_parts).strip()

            tool_response_parts = []
            for fc in function_calls:
                fn_name = fc.name
                fn_args = dict(fc.args)

                if fn_name in _FUNCTION_MAP:
                    result = _FUNCTION_MAP[fn_name](**fn_args)
                else:
                    result = {"error": f"Unknown function: {fn_name}"}

                tool_response_parts.append(
                    genai.protos.Part(
                        function_response=genai.protos.FunctionResponse(
                            name=fn_name,
                            response={"result": result},
                        )
                    )
                )

            response = self.chat.send_message(tool_response_parts)

        return "I'm sorry, I had trouble processing that request. Please try again."
