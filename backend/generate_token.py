import os
from livekit.api import AccessToken, VideoGrants

LIVEKIT_API_KEY = "APIVgPBEYYNd6eC"
LIVEKIT_API_SECRET = "mgpOJP17V06FXz8GWkv9gEAPuRNaNxqmM0Ims4V7PYN"

room_name = "appointment-room"
participant_name = "user"

token = AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
token.with_identity(participant_name)
token.with_name(participant_name)
token.with_grants(VideoGrants(
    room_join=True,
    room=room_name,
    can_publish=True,
    can_subscribe=True,
))

jwt_token = token.to_jwt()
print("Your LiveKit token:")
print(jwt_token)
