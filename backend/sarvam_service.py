import os
import base64
import requests
import asyncio
from dotenv import load_dotenv

load_dotenv()

SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")
STT_URL = "https://api.sarvam.ai/speech-to-text"
TTS_URL = "https://api.sarvam.ai/text-to-speech"


def speech_to_text(audio_bytes: bytes, language_code: str = "en-IN") -> dict:
    """
    Convert audio bytes to text using Sarvam STT.

    Args:
        audio_bytes: Raw audio bytes (wav/webm/mp3)
        language_code: BCP-47 language code, e.g. 'en-IN', 'hi-IN'

    Returns:
        dict with 'transcript' and optional 'language_code'
    """
    if not SARVAM_API_KEY:
        return {"error": "SARVAM_API_KEY not set", "transcript": ""}

    headers = {"api-subscription-key": SARVAM_API_KEY}
    files = {
        "file": ("audio.wav", audio_bytes, "audio/wav"),
    }
    data = {
        "language_code": language_code,
        "model": "saarika:v2.5",
        "with_timestamps": "false",
    }

    try:
        response = requests.post(STT_URL, headers=headers, files=files, data=data, timeout=30)
        response.raise_for_status()
        result = response.json()
        transcript = result.get("transcript", "")
        return {
            "transcript": transcript,
            "language_code": result.get("language_code", language_code),
        }
    except requests.exceptions.HTTPError as e:
        return {"error": f"Sarvam STT HTTP error: {e.response.status_code} - {e.response.text}", "transcript": ""}
    except Exception as e:
        return {"error": f"Sarvam STT error: {str(e)}", "transcript": ""}


async def speech_to_text_stream(audio_bytes: bytes, language_code: str = "en-IN") -> str:
    """
    Convert speech audio to text using Sarvam AI streaming STT API.

    Args:
        audio_bytes: Audio bytes data
        language_code: Language code (default: "en-IN")

    Returns:
        str: Transcript text
    """
    # Sarvam doesn't currently support streaming STT, so we'll use the regular STT
    # In a production environment, you'd use a true streaming STT service
    result = speech_to_text(audio_bytes, language_code)

    if "transcript" in result and result["transcript"]:
        return result["transcript"]
    elif "error" in result:
        print(f"STT error: {result['error']}")
        return ""
    else:
        return ""


def text_to_speech(text: str, language_code: str = "en-IN", speaker: str = "meera") -> dict:
    """
    Convert text to speech using Sarvam AI TTS API.

    Args:
        text: Text to convert to speech
        language_code: Language code (default: "en-IN")
        speaker: Speaker voice (default: "meera")

    Returns:
        dict: Response containing audio data and metadata
    """
    if not SARVAM_API_KEY:
        return {"error": "SARVAM_API_KEY not set", "audio_base64": ""}

    headers = {
        "api-subscription-key": SARVAM_API_KEY,
        "Content-Type": "application/json",
    }
    payload = {
        "inputs": [text[:500]],
        "target_language_code": language_code,
        "speaker": speaker,
        "pitch": 0,
        "pace": 1.0,
        "loudness": 1.5,
        "speech_sample_rate": 22050,
        "enable_preprocessing": True,
        "model": "bulbul:v1",
    }

    try:
        response = requests.post(TTS_URL, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        result = response.json()
        audios = result.get("audios", [])
        if not audios:
            return {"error": "No audio returned from Sarvam TTS", "audio_base64": ""}
        return {
            "audio_base64": audios[0],
            "content_type": "audio/wav",
        }
    except requests.exceptions.HTTPError as e:
        return {"error": f"Sarvam TTS HTTP error: {e.response.status_code} - {e.response.text}", "audio_base64": ""}
    except Exception as e:
        return {"error": f"Sarvam TTS error: {str(e)}", "audio_base64": ""}


async def text_to_speech_stream(text: str, language_code: str = "en-IN", speaker: str = "meera"):
    """
    Convert text to speech using Sarvam AI TTS API (streaming simulation).

    Args:
        text: Text to convert to speech
        language_code: Language code (default: "en-IN")
        speaker: Speaker voice (default: "meera")

    Yields:
        bytes: Audio chunks
    """
    # Sarvam doesn't currently support streaming TTS, so we'll simulate streaming
    # by yielding the complete audio in chunks
    result = text_to_speech(text, language_code, speaker)

    if "audio_base64" in result and result["audio_base64"]:
        # Simulate streaming by yielding chunks
        audio_base64 = result["audio_base64"]
        audio_bytes = base64.b64decode(audio_base64)

        # Yield in chunks of 3200 bytes (typical audio frame size)
        chunk_size = 3200
        for i in range(0, len(audio_bytes), chunk_size):
            yield audio_bytes[i:i + chunk_size]
            await asyncio.sleep(0.01)  # Small delay to simulate streaming
    elif "error" in result:
        print(f"TTS error: {result['error']}")
