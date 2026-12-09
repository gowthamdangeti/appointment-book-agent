# AI Appointment Booking Agent

A full-stack Voice AI appointment booking assistant that enables users to book, manage, and cancel appointments through natural voice or text conversations.

Built using Python Flask, React, Gemini AI, Sarvam AI, and Google Calendar API.

## Overview

The AI Appointment Booking Agent combines conversational AI, speech processing, and calendar automation to simplify appointment scheduling.

Users can speak or type their requests. The AI assistant processes the request, checks Google Calendar availability, and performs appointment operations through AI function calling.

## Features

### Voice AI
- Voice input using microphone recording.
- Speech-to-Text using Sarvam AI Saarika v2.
- AI-powered conversation using Gemini 1.5 Flash.
- Text-to-Speech using Sarvam AI Bulbul v1.
- Conversation transcripts displayed in the chat interface.

### Appointment Management
- Book appointments using natural language.
- Check available time slots through Google Calendar.
- Retrieve upcoming appointments.
- Cancel appointments using event IDs.
- Support text-based appointment requests.

### Google Calendar Integration
- Google Calendar API integration using a service account.
- Calendar availability checking.
- Automatic calendar event creation.
- Attendee invitation emails through Google Calendar.
- Appointment management through AI function calling.

### Frontend
- React-based chat interface.
- Voice recording controls.
- AI and user conversation messages.
- Text input fallback.
- Audio playback and mute controls.
- Conversation reset functionality.

## Architecture

```text
              USER
                |
         Voice or Text Input
                |
          React Frontend
                |
           Flask Backend
                |
          Sarvam AI STT
                |
           Gemini AI Agent
          (Function Calling)
                |
       Appointment Management
                |
       Google Calendar API
                |
        Booking Confirmation
                |
          Sarvam AI TTS
                |
         Audio Response
                |
              USER
```

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, Flask |
| AI Model | Gemini 1.5 Flash |
| Speech-to-Text | Sarvam AI Saarika v2 |
| Text-to-Speech | Sarvam AI Bulbul v1 |
| Calendar | Google Calendar API |
| Communication | REST API |

## Project Structure

```text
appointment-book-agent/
│
├── backend/
│   ├── app.py
│   ├── gemini_agent.py
│   ├── calendar_service.py
│   ├── sarvam_service.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── ChatMessage.jsx
│   │   │   ├── VoiceButton.jsx
│   │   │   ├── TextInput.jsx
│   │   │   └── StatusBar.jsx
│   │   └── hooks/
│   │       └── useVoiceRecorder.js
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Google Cloud account
- Gemini API key
- Sarvam AI API key

### 1. Clone Repository

```bash
git clone https://github.com/gowthamdangeti/appointment-book-agent.git

cd appointment-book-agent
```

### 2. Configure Google Calendar

1. Open Google Cloud Console.
2. Create a Google Cloud project.
3. Enable Google Calendar API.
4. Create a service account.
5. Download the service account JSON credentials.
6. Place the credentials file inside the backend directory.
7. Share your Google Calendar with the service account email and grant permission to manage events.

### 3. Backend Setup

```bash
cd backend

copy .env.example .env

pip install -r requirements.txt

python app.py
```

Configure your `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key
SARVAM_API_KEY=your_sarvam_api_key
GOOGLE_SERVICE_ACCOUNT_FILE=service_account.json
GOOGLE_CALENDAR_ID=primary
CALENDAR_OWNER_NAME=My Business
TIMEZONE=Asia/Kolkata
FLASK_PORT=5000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open the application at:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/voice` | Voice-based AI interaction |
| POST | `/api/chat` | Text-based AI interaction |
| POST | `/api/reset` | Reset conversation history |

### Voice API

`POST /api/voice`

Content type: `multipart/form-data`

Parameters:

- `audio`: WebM or WAV audio file.
- `language_code`: Language code (default: `en-IN`).
- `tts_speaker`: Sarvam TTS speaker (default: `meera`).

### Chat API

`POST /api/chat`

Example request:

```json
{
  "message": "Book an appointment for tomorrow at 2pm",
  "tts_enabled": true,
  "language_code": "en-IN",
  "tts_speaker": "meera"
}
```

## UI Screenshots

Screenshots will be added after the updated interface is implemented.

Planned interface sections:

- AI Appointment Booking Landing Page
- AI Chat Dashboard
- Calendar Dashboard
- Appointment Booking Interface

## Future Improvements

- Enhanced appointment management dashboard.
- Multiple calendar support.
- Improved conversational context handling.
- Additional Indian language support.
- Appointment reminders and notifications.
- User authentication and personalized scheduling.

## Project Status

The project includes voice and text-based AI interaction, Gemini function calling, and Google Calendar integration as documented above.

UI enhancements and additional features are planned.

## Author

**Durga Gowtham Dangeti**

- GitHub: https://github.com/gowthamdangeti
- LinkedIn: https://www.linkedin.com/in/durgagowthamdangeti

---

Built with Python, React, Gemini AI, Sarvam AI, and Google Calendar API.
