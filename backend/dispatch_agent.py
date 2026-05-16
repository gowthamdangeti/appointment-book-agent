import os
import requests
from dotenv import load_dotenv

load_dotenv()

LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET")
LIVEKIT_URL = os.getenv("LIVEKIT_URL")

# Convert wss:// to https:// for HTTP API
http_url = LIVEKIT_URL.replace("wss://", "https://")

print(f"Connecting to LiveKit at: {http_url}")

room_name = "appointment-room"

# Create room
room_url = f"{http_url}/twirp/livekit.RoomService/CreateRoom"
headers = {
    "Authorization": f"Bearer {LIVEKIT_API_KEY}",
    "Content-Type": "application/json"
}
room_data = {
    "name": room_name
}

print(f"Creating room: {room_name}")
room_response = requests.post(room_url, json=room_data, headers=headers)
print(f"Room creation response: {room_response.status_code}")
print(f"Room creation body: {room_response.text}")

# Dispatch agent to room
dispatch_url = f"{http_url}/twirp/livekit.AgentDispatchService/CreateDispatch"
dispatch_data = {
    "room": room_name,
    "agent": "appointment-agent"
}

print(f"Dispatching agent: appointment-agent to room: {room_name}")
dispatch_response = requests.post(dispatch_url, json=dispatch_data, headers=headers)
print(f"Agent dispatch response: {dispatch_response.status_code}")
print(f"Agent dispatch body: {dispatch_response.text}")

if dispatch_response.status_code == 200:
    print("✅ Agent dispatched successfully!")
else:
    print("❌ Agent dispatch failed")
