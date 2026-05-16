from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from livekit.api import AccessToken, VideoGrants
import os
import requests
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET")
LIVEKIT_URL = os.getenv("LIVEKIT_URL")

@app.route("/")
def index():
    return jsonify({"status": "ok", "message": "Token server running"})

@app.route("/token", methods=["POST"])
def create_token():
    """Generate a LiveKit access token for the frontend"""
    print("Token endpoint called")
    data = request.get_json() or {}
    room_name = data.get("room_name", "appointment-room")
    participant_name = data.get("participant_name", "user")
    print(f"Room: {room_name}, Participant: {participant_name}")
    
    token = AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
    token.with_identity(participant_name)
    token.with_name(participant_name)
    token.with_metadata('{"agent":"appointment-agent"}')
    token.with_grants(VideoGrants(
        room_join=True,
        room=room_name,
        can_publish=True,
        can_subscribe=True,
        can_publish_data=True,
    ))

    return jsonify({
        "token": token.to_jwt(),
        "room_name": room_name,
        "participant_name": participant_name,
        "livekit_url": LIVEKIT_URL
    })

if __name__ == "__main__":
    print(f"Token server starting on port 5001")
    print(f"LiveKit URL: {LIVEKIT_URL}")
    app.run(host="0.0.0.0", port=5001, debug=False)
