import os
import json
import asyncio
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from livekit import api
from livekit.api import AccessToken, VideoGrants
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Environment variables
LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET")
LIVEKIT_URL = os.getenv("LIVEKIT_URL")

@app.route("/")
def index():
    return jsonify({"status": "ok", "message": "Professional Token Server Running"})

async def trigger_agent_dispatch(room_name, metadata):
    """Explicitly dispatch the agent to the room with metadata for professional orchestration"""
    lkapi = api.LiveKitAPI(url=LIVEKIT_URL, api_key=LIVEKIT_API_KEY, api_secret=LIVEKIT_API_SECRET)
    try:
        req = api.CreateAgentDispatchRequest(
            agent_name="appointment-agent",
            room=room_name,
            metadata=json.dumps(metadata)
        )
        dispatch = await lkapi.agent_dispatch.create_dispatch(req)
        print(f"Successfully dispatched agent: {dispatch.id}")
        return dispatch.id
    except Exception as e:
        print(f"Error dispatching agent: {e}")
        return None
    finally:
        await lkapi.aclose()

@app.route("/token", methods=["POST"])
def create_token():
    """Generate a LiveKit access token and trigger agent dispatch"""
    data = request.get_json() or {}
    room_name = data.get("room_name", "appointment-room")
    participant_name = data.get("participant_name", "user")
    
    # Session metadata to pass to the agent (Convozent style)
    session_metadata = {
        "room": room_name,
        "participant": participant_name,
        "conversation_id": str(uuid.uuid4())
    }
    
    # Create the access token
    token = AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
    token.with_identity(participant_name)
    token.with_name(participant_name)
    token.with_metadata(json.dumps({"agent": "appointment-agent"}))
    token.with_grants(VideoGrants(
        room_join=True,
        room=room_name,
        can_publish=True,
        can_subscribe=True,
        can_publish_data=True,
    ))

    # Trigger agent dispatch asynchronously
    try:
        asyncio.run(trigger_agent_dispatch(room_name, session_metadata))
    except Exception as e:
        print(f"Failed to dispatch agent: {e}")

    return jsonify({
        "token": token.to_jwt(),
        "room_name": room_name,
        "participant_name": participant_name,
        "livekit_url": LIVEKIT_URL
    })

if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", 5001))
    print(f"Token server starting on port {port}")
    app.run(host="0.0.0.0", port=port, debug=True)
