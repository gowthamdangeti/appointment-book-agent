# AI Appointment Booking Agent

A full-stack voice AI assistant for booking appointments with Google Calendar integration.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + TailwindCSS |
| Backend | Python Flask |
| AI Agent | Gemini 1.5 Flash (function calling) |
| STT | Sarvam AI (`saarika:v2`) |
| TTS | Sarvam AI (`bulbul:v1`) |
| Calendar | Google Calendar API (service account) |

## Flow

```
User Voice → Sarvam STT → Gemini Agent → Google Calendar
                                ↓
                        Sarvam TTS → Audio playback
                                ↓
                    Chat UI (both user + agent messages)
```

---

## Setup

### 1. Google Calendar API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → Enable **Google Calendar API**
3. Create a **Service Account** → Download the JSON key
4. Copy the JSON key file to `backend/service_account.json`
5. Share your Google Calendar with the service account email (give it **"Make changes to events"** permission)

### 2. Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create an API key

### 3. Sarvam AI API Key

1. Visit [Sarvam AI](https://www.sarvam.ai/) and sign up
2. Get your API subscription key from the dashboard

### 4. Backend Setup

```bash
cd backend

# Copy and fill in your credentials
copy .env.example .env

# Install dependencies
pip install -r requirements.txt

# Run the Flask server
python app.py
```

Edit `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key
SARVAM_API_KEY=your_sarvam_api_key
GOOGLE_SERVICE_ACCOUNT_FILE=service_account.json
GOOGLE_CALENDAR_ID=primary
CALENDAR_OWNER_NAME=My Business
TIMEZONE=Asia/Kolkata
FLASK_PORT=5000
```

### 5. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/voice` | Audio → STT → Gemini → TTS |
| POST | `/api/chat` | Text → Gemini → TTS |
| POST | `/api/reset` | Reset conversation history |

### `/api/voice` — multipart/form-data
- `audio` — audio file (webm/wav)
- `language_code` — BCP-47 code (default: `en-IN`)
- `tts_speaker` — Sarvam speaker (default: `meera`)

### `/api/chat` — JSON
```json
{
  "message": "Book an appointment for tomorrow at 2pm",
  "tts_enabled": true,
  "language_code": "en-IN",
  "tts_speaker": "meera"
}
```

---

## Features

- **Voice input**: Hold mic button → speak → release → auto-processes
- **Voice output**: Agent responses played as audio via Sarvam TTS
- **Live transcripts**: Both user speech and agent replies shown in chat UI
- **Slot checking**: Agent queries Google Calendar for real free slots
- **Booking**: Creates calendar event with attendee invite email
- **Upcoming appointments**: Agent can list scheduled appointments
- **Cancellation**: Agent can cancel by event ID
- **Text fallback**: Type messages if mic is unavailable
- **Audio toggle**: Mute/unmute TTS from status bar
- **Conversation reset**: Clear context and start fresh

---

## Project Structure

```
appointment-book-agent/
├── backend/
│   ├── app.py                 # Flask routes
│   ├── gemini_agent.py        # Gemini + function calling
│   ├── calendar_service.py    # Google Calendar operations
│   ├── sarvam_service.py      # Sarvam STT + TTS
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx             # Main app + state management
    │   ├── components/
    │   │   ├── ChatMessage.jsx # Individual chat bubble
    │   │   ├── VoiceButton.jsx # Mic button with animations
    │   │   ├── TextInput.jsx   # Text input fallback
    │   │   └── StatusBar.jsx   # Connection + audio status
    │   └── hooks/
    │       └── useVoiceRecorder.js  # MediaRecorder hook
    ├── package.json
    └── vite.config.js
```
