import os
from livekit.agents import Agent, AgentSession, JobContext, WorkerOptions, cli
from livekit.plugins import sarvam, google, silero
from calendar_service import create_booking
from dotenv import load_dotenv

load_dotenv()

vad = silero.VAD.load()

stt = sarvam.STT(
    api_key=os.getenv("SARVAM_API_KEY"),
    language="en-IN",
)

llm = google.LLM(
    model="gemini-2.5-flash-lite",
    api_key=os.getenv("GEMINI_API_KEY"),
    temperature=0.7,
)

tts = sarvam.TTS(
    model="bulbul:v3",
    target_language_code="en-IN",
    speaker="simran",
    api_key=os.getenv("SARVAM_API_KEY"),
)


def book_appointment(start_time, end_time, name, email):
    """Book an appointment on Google Calendar"""
    link = create_booking(start_time, end_time, name, email)
    if link:
        return f"Appointment booked successfully! You can view it here: {link}"
    else:
        return "I couldn't book the appointment. Please try again."


agent = Agent(
    instructions="""
    You are a realtime AI appointment booking assistant.

    Your responsibilities:
    - collect customer name
    - collect customer email
    - ask preferred date and time
    - confirm timezone
    - book Google Calendar appointments
    - speak naturally and briefly
    - keep responses conversational
    - if calendar booking fails, let the user know and ask them to try again
    
    Be friendly and professional. Keep your responses short since they will be spoken.
    """,
    tools=[book_appointment],
    stt=stt,
    llm=llm,
    tts=tts,
    vad=vad,
)


async def entrypoint(ctx: JobContext):
    """Entry point for LiveKit agent - called when a participant joins the room"""
    print(f"Agent started for room: {ctx.room.name}")
    print(f"Participant: {ctx.participant.identity}")
    print(f"Room participants: {[p.identity for p in ctx.room.participants.values()]}")
    
    session = AgentSession()

    await session.start(
        room=ctx.room,
        agent=agent,
    )

    # Greet the user when they join
    await session.say(
        "Hello! I'm your appointment booking assistant. How can I help you today?",
        allow_interruptions=True,
    )


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            agent_name="appointment-agent",
        ),
    )
