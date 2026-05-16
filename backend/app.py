import os
import io
import base64
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from gemini_agent import VoiceAgent
from sarvam_service import speech_to_text, text_to_speech
from livekit_service import LiveKitAudioProcessor

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY", "dev-secret-key")
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

agent = VoiceAgent()
livekit_processor = LiveKitAudioProcessor()


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "Appointment Voice Agent is running"})


@app.route("/api/voice", methods=["POST"])
def voice_endpoint():
    """
    Accepts audio file, runs STT → Gemini Agent → TTS pipeline.

    Request: multipart/form-data
        - audio: audio file (wav/webm)
        - language_code: optional, default 'en-IN'
        - tts_speaker: optional, default 'meera'

    Response JSON:
        - user_transcript: what the user said
        - agent_text: agent's response text
        - audio_base64: base64-encoded WAV of agent response
        - stt_error: STT error if any
        - tts_error: TTS error if any
    """
    if "audio" not in request.files:
        return jsonify({"error": "No audio file provided"}), 400

    audio_file = request.files["audio"]
    audio_bytes = audio_file.read()
    language_code = request.form.get("language_code", "en-IN")
    tts_speaker = request.form.get("tts_speaker", "meera")

    stt_result = speech_to_text(audio_bytes, language_code=language_code)
    user_transcript = stt_result.get("transcript", "")
    stt_error = stt_result.get("error")

    if not user_transcript:
        return jsonify({
            "user_transcript": "",
            "agent_text": "I didn't catch that. Could you please speak again?",
            "audio_base64": "",
            "stt_error": stt_error or "Empty transcript",
            "tts_error": None,
        })

    agent_text = agent.process_message(user_transcript)

    tts_result = text_to_speech(agent_text, language_code=language_code, speaker=tts_speaker)
    audio_base64 = tts_result.get("audio_base64", "")
    tts_error = tts_result.get("error")

    return jsonify({
        "user_transcript": user_transcript,
        "agent_text": agent_text,
        "audio_base64": audio_base64,
        "stt_error": stt_error,
        "tts_error": tts_error,
    })


@app.route("/api/chat", methods=["POST"])
def chat_endpoint():
    """
    Text-only chat endpoint (no audio). Useful for testing or text input fallback.

    Request JSON:
        - message: user text message
        - tts_enabled: bool (default true), whether to include TTS audio
        - language_code: optional, default 'en-IN'
        - tts_speaker: optional, default 'meera'

    Response JSON:
        - user_text: echoed user message
        - agent_text: agent's response
        - audio_base64: base64 WAV (if tts_enabled)
        - tts_error: TTS error if any
    """
    data = request.get_json()
    if not data or not data.get("message"):
        return jsonify({"error": "No message provided"}), 400

    user_text = data["message"].strip()
    tts_enabled = data.get("tts_enabled", True)
    language_code = data.get("language_code", "en-IN")
    tts_speaker = data.get("tts_speaker", "meera")

    agent_text = agent.process_message(user_text)

    audio_base64 = ""
    tts_error = None
    if tts_enabled:
        tts_result = text_to_speech(agent_text, language_code=language_code, speaker=tts_speaker)
        audio_base64 = tts_result.get("audio_base64", "")
        tts_error = tts_result.get("error")

    return jsonify({
        "user_text": user_text,
        "agent_text": agent_text,
        "audio_base64": audio_base64,
        "tts_error": tts_error,
    })


@app.route("/api/reset", methods=["POST"])
def reset_conversation():
    """Reset the agent conversation history."""
    agent.reset()
    return jsonify({"status": "ok", "message": "Conversation reset"})


@app.route("/api/livekit/token", methods=["POST"])
def create_livekit_token():
    """
    Generate a LiveKit access token for joining a room.
    
    Request JSON:
        - room_name: optional, default 'appointment-room'
        - participant_name: optional, auto-generated if not provided
    
    Response JSON:
        - token: JWT access token
        - room_name: room name
        - participant_name: participant name
        - livekit_url: LiveKit server URL
    """
    data = request.get_json() or {}
    room_name = data.get("room_name", "appointment-room")
    participant_name = data.get("participant_name", f"user-{uuid.uuid4().hex[:8]}")
    
    try:
        token = livekit_processor.create_access_token(room_name, participant_name)
        return jsonify({
            "token": token,
            "room_name": room_name,
            "participant_name": participant_name,
            "livekit_url": os.getenv("LIVEKIT_URL")
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", 5000))
    debug = str(os.getenv("FLASK_DEBUG", "False")).lower() in ("true", "1", "yes")
    print(f"Starting Appointment Voice Agent on port {port}")
    app.run(host="0.0.0.0", port=port, debug=debug)
