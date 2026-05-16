import asyncio
import os
from typing import Optional
from dotenv import load_dotenv
from livekit import rtc
from livekit.agents import (
    Agent,
    AgentSession,
    JobContext,
    WorkerOptions,
    cli,
)
from gemini_agent import VoiceAgent
from sarvam_service import speech_to_text_stream, text_to_speech_stream

load_dotenv()

class AppointmentAgent(Agent):
    def __init__(self):
        super().__init__()
        self.voice_agent = VoiceAgent()
        self.stt_enabled = True
        self.tts_enabled = True
        self.audio_buffer = bytearray()
        self.buffer_size = 3200  # 200ms at 16kHz
        self.is_speaking = False
        self.user_speaking = False
        self.interrupted = False

    async def on_enter(self, agent_session: AgentSession):
        """Called when the agent joins a room"""
        print("AppointmentAgent joined the room")
        await super().on_enter(agent_session)

    async def on_leave(self, agent_session: AgentSession):
        """Called when the agent leaves a room"""
        print("AppointmentAgent left the room")
        await super().on_leave(agent_session)

    async def on_audio_track(self, track: rtc.Track, participant: rtc.RemoteParticipant):
        """Handle incoming audio track from user"""
        audio_stream = rtc.AudioStream(track)
        
        async for frame in audio_stream:
            # Process audio frame directly (no buffering for VAD)
            audio_bytes = frame.data.tobytes()
            await self.process_audio_chunk(audio_bytes)

    async def process_audio_chunk(self, audio_bytes: bytes):
        """Process audio chunk through the streaming pipeline"""
        try:
            # Simple VAD: Check audio energy
            audio_energy = sum(abs(b - 128) for b in audio_bytes) / len(audio_bytes)
            
            # Detect if user is speaking
            if audio_energy > 10:  # Threshold for voice activity
                self.user_speaking = True
                
                # If agent is speaking and user starts speaking, handle interruption
                if self.is_speaking and not self.interrupted:
                    self.interrupted = True
                    self.is_speaking = False
                    print("User interrupted agent")
                    return  # Stop current response
            else:
                # User stopped speaking - trigger turn detection
                if self.user_speaking and not self.is_speaking:
                    # User finished speaking, process the buffered audio
                    self.user_speaking = False
                    await self.process_turn()
                    
            # Buffer audio for turn detection
            self.audio_buffer.extend(audio_bytes)
            
            # Keep buffer size manageable
            if len(self.audio_buffer) > 16000:  # 1 second at 16kHz
                self.audio_buffer = self.audio_buffer[-16000:]
                
        except Exception as e:
            print(f"Error processing audio chunk: {e}")

    async def process_turn(self):
        """Process a complete turn of speech"""
        if len(self.audio_buffer) < 3200:
            return  # Not enough audio
            
        audio_bytes = bytes(self.audio_buffer)
        self.audio_buffer = bytearray()
        
        try:
            # STT: Audio → Text
            if self.stt_enabled:
                transcript = await speech_to_text_stream(audio_bytes, language_code="en-IN")
                
                if transcript and len(transcript.strip()) > 0:
                    print(f"User transcript: {transcript}")
                    
                    # Gemini: Text → Streaming Text Response
                    self.is_speaking = True
                    self.interrupted = False
                    
                    full_response = ""
                    async for chunk in self.voice_agent.process_streaming(transcript):
                        if chunk:
                            full_response += chunk
                            # Check for interruption
                            if self.interrupted:
                                print("Response interrupted")
                                break
                    
                    if not self.interrupted and full_response:
                        print(f"Agent response: {full_response}")
                        
                        # TTS: Text → Streaming Audio
                        if self.tts_enabled:
                            async for audio_chunk in text_to_speech_stream(
                                full_response, 
                                language_code="en-IN",
                                speaker="meera"
                            ):
                                if self.interrupted:
                                    break
                                # Send audio back through LiveKit
                                await self.play_audio_chunk(audio_chunk)
                    
                    self.is_speaking = False
                    
        except Exception as e:
            print(f"Error processing turn: {e}")
            self.is_speaking = False

    async def play_audio_chunk(self, audio_bytes: bytes):
        """Play audio chunk through LiveKit"""
        try:
            # Convert bytes to audio frame
            frame = rtc.AudioFrame(
                data=bytes,
                sample_rate=16000,
                num_channels=1,
                samples_per_channel=len(bytes) // 2
            )
            
            # Publish audio track for duplex audio
            if self.room and self.room.local_participant:
                # Create audio source if not exists
                if not hasattr(self, 'audio_source') or self.audio_source is None:
                    self.audio_source = rtc.AudioSource(16000, 1)
                    self.room.local_participant.publish_audio_track(self.audio_source)
                
                # Write audio frame
                if self.audio_source:
                    self.audio_source.capture_frame(frame)
                    
        except Exception as e:
            print(f"Error playing audio chunk: {e}")

async def entrypoint(job: JobContext):
    """Entry point for the LiveKit agent"""
    agent = AppointmentAgent()
    await agent.start(job)

if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
        )
    )
