import os
import json
import logging
from livekit.agents import (
    AgentSession,
    Agent,
    JobContext,
    JobProcess,
    cli,
    AgentServer,
    llm,
    function_tool,
)
from livekit.plugins import sarvam, google, silero, openai
from calendar_service import create_booking
from dotenv import load_dotenv

load_dotenv()

# Setup logging
logger = logging.getLogger("appointment-agent")
logger.setLevel(logging.INFO)

def prewarm(proc: JobProcess):
    """Prewarm the VAD model to reduce first-time latency"""
    proc.userdata["vad"] = silero.VAD.load()

@function_tool
async def book_appointment(
    start_time: str, 
    end_time: str, 
    name: str, 
    email: str
):
    """
    Book an appointment on Google Calendar.
    """
    logger.info(f"Booking appointment for {name} ({email}) at {start_time}")
    # We'll make create_booking async as well for consistency
    link = await create_booking(start_time, end_time, name, email)
    if link:
        return f"Appointment booked successfully! You can view it here: {link}"
    else:
        return "I couldn't book the appointment. Please try again."

class AppointmentAssistant(Agent):
    def __init__(self, instructions: str):
        super().__init__(
            instructions=instructions,
            tools=[book_appointment]
        )

async def entrypoint(ctx: JobContext):
    """Entry point for LiveKit agent - called when a job is assigned to the worker"""
    
    # Parse metadata for dynamic configuration if provided
    metadata = json.loads(ctx.job.metadata) if ctx.job.metadata else {}
    custom_instructions = metadata.get("prompt") or metadata.get("instructions")
    
    # Connect to the room
    await ctx.connect()
    logger.info(f"Agent connected to room: {ctx.room.name}")
    
    # Wait for the user participant to be present
    participant = await ctx.wait_for_participant()
    logger.info(f"Greeting participant: {participant.identity}")

    # Retrieve prewarmed VAD
    vad = ctx.proc.userdata["vad"]
    
    # Default instructions for the appointment booking persona
    instructions = custom_instructions or """
    You are a professional AI receptionist.
    
    Responsibilities:
    - Collect customer name and email.
    - Ask for the preferred date and time.
    - Use the 'book_appointment' tool to schedule the meeting in Google Calendar.
    - Confirm the booking details naturally.
    
    Guidelines:
    - Speak naturally and keep responses brief.
    - Be friendly but professional.
    - If a booking fails, explain why and offer to try again.
    """
    
    assistant = AppointmentAssistant(instructions=instructions)

    # Initialize the Voice Session with professional plugins
    session = AgentSession(
        stt=sarvam.STT(
            api_key=os.getenv("SARVAM_API_KEY"),
            language="en-IN",
        ),
        tts=sarvam.TTS(
            model="bulbul:v3",
            target_language_code="en-IN",
            speaker="simran",
            api_key=os.getenv("SARVAM_API_KEY"),
        ),
        llm=openai.LLM(
            base_url="https://openrouter.ai/api/v1",
            api_key=os.getenv("OPENROUTER_API_KEY"),
            model="google/gemini-2.0-flash-001",
        ),
        vad=vad
    )

    # Start the session in the room
    await session.start(
        room=ctx.room,
        agent=assistant,
    )

    # Initial greeting
    await session.say("Hello! I'm your appointment booking assistant. How can I help you today?", allow_interruptions=True)

# Define the server with prewarming support
server = AgentServer(setup_fnc=prewarm)

# Register the rtc_session handler for our agent
@server.rtc_session(agent_name="appointment-agent")
async def session_entrypoint(ctx: JobContext):
    await entrypoint(ctx)

if __name__ == "__main__":
    # Start the worker
    cli.run_app(server)
