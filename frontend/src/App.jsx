import React, { useState, useEffect, useRef, useCallback } from "react";
import { RotateCcw, ChevronDown } from "lucide-react";
import ChatMessage from "./components/ChatMessage.jsx";
import VoiceButton from "./components/VoiceButton.jsx";
import TextInput from "./components/TextInput.jsx";
import StatusBar from "./components/StatusBar.jsx";
import LiveKitAudio from "./components/LiveKitAudio.jsx";
import { useVoiceRecorder } from "./hooks/useVoiceRecorder.js";
import { apiHealth, apiChat, apiVoice, apiReset } from "./api.js";

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  text: "Hello! I'm your AI appointment assistant. I can check availability, book appointments, and manage your calendar. Tap the mic button to speak, or type your message below.",
  timestamp: Date.now(),
  audio_base64: null,
};

function base64ToAudioBlob(base64, mimeType = "audio/wav") {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mimeType });
}

export default function App() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [recorderError, setRecorderError] = useState(null);
  const [useLiveKit, setUseLiveKit] = useState(false);

  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const audioRef = useRef(null);
  const currentAudioRef = useRef(null);

  const { isRecording, startRecording, stopRecording, error: micError } = useVoiceRecorder();

  useEffect(() => {
    apiHealth()
      .then(() => setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, []);

  useEffect(() => {
    if (micError) setRecorderError(micError);
  }, [micError]);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleScroll = () => {
    const el = chatContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 200);
  };

  const playAudio = useCallback((base64Audio) => {
    if (!audioEnabled || !base64Audio) return;
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    const blob = base64ToAudioBlob(base64Audio);
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudioRef.current = audio;
    setIsPlayingAudio(true);
    audio.play().catch(() => setIsPlayingAudio(false));
    audio.onended = () => {
      setIsPlayingAudio(false);
      URL.revokeObjectURL(url);
    };
    audio.onerror = () => {
      setIsPlayingAudio(false);
      URL.revokeObjectURL(url);
    };
  }, [audioEnabled]);

  const addMessage = (msg) => {
    setMessages((prev) => [...prev, { id: Date.now() + Math.random(), ...msg }]);
  };

  const updateLastMessage = (updater) => {
    setMessages((prev) => {
      const next = [...prev];
      next[next.length - 1] = { ...next[next.length - 1], ...updater };
      return next;
    });
  };

  const handleVoiceButtonClick = async () => {
    if (isProcessing) return;
    setRecorderError(null);

    if (!isRecording) {
      await startRecording();
      return;
    }

    const audioBlob = await stopRecording();
    if (!audioBlob) return;

    const userPlaceholder = {
      id: Date.now(),
      role: "user",
      text: "🎤 Transcribing…",
      timestamp: Date.now(),
      loading: true,
    };
    addMessage(userPlaceholder);

    const agentPlaceholder = {
      id: Date.now() + 1,
      role: "assistant",
      text: "",
      timestamp: Date.now(),
      loading: true,
    };

    setIsProcessing(true);

    try {
      const data = await apiVoice(audioBlob, "en-IN", "meera");

      updateLastMessage({
        text: data.user_transcript || "(unclear audio)",
        loading: false,
        error: data.stt_error || null,
      });

      addMessage({
        id: Date.now() + 2,
        role: "assistant",
        text: data.agent_text,
        timestamp: Date.now(),
        loading: false,
        audio_base64: data.audio_base64 || null,
        error: data.tts_error || null,
      });

      if (data.audio_base64) {
        playAudio(data.audio_base64);
      }
    } catch (err) {
      console.error("Voice processing error:", err);
      updateLastMessage({ text: "⚠️ Failed to process audio.", loading: false, error: err.message });
      addMessage({
        id: Date.now() + 2,
        role: "assistant",
        text: "Sorry, I couldn't process your audio. Please try again.",
        timestamp: Date.now(),
        loading: false,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextSend = async (text) => {
    if (isProcessing) return;

    addMessage({ role: "user", text, timestamp: Date.now(), loading: false });
    addMessage({ role: "assistant", text: "", timestamp: Date.now(), loading: true });

    setIsProcessing(true);

    try {
      const data = await apiChat(text, audioEnabled, "en-IN", "meera");

      updateLastMessage({
        text: data.agent_text,
        loading: false,
        audio_base64: data.audio_base64 || null,
        error: data.tts_error || null,
      });

      if (data.audio_base64) {
        playAudio(data.audio_base64);
      }
    } catch (err) {
      console.error("Chat processing error:", err);
      updateLastMessage({
        text: "Sorry, something went wrong. Please try again.",
        loading: false,
        error: err.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = async () => {
    try {
      await apiReset();
    } catch (_) {}
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    setIsPlayingAudio(false);
    setMessages([{ ...WELCOME_MESSAGE, id: Date.now(), timestamp: Date.now() }]);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0f0f1a]">
      <StatusBar
        backendOnline={backendOnline}
        isPlayingAudio={isPlayingAudio}
        audioEnabled={audioEnabled}
        onToggleAudio={() => setAudioEnabled((v) => !v)}
      />

      <div className="flex-1 overflow-hidden relative">
        <div
          ref={chatContainerRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto scrollbar-thin px-4 py-6 space-y-1"
        >
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onPlayAudio={playAudio}
            />
          ))}
          <div ref={chatEndRef} />
        </div>

        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-4 right-4 w-8 h-8 bg-slate-700 hover:bg-slate-600 rounded-full
                       flex items-center justify-center text-slate-300 shadow-lg transition-all"
          >
            <ChevronDown size={16} />
          </button>
        )}
      </div>

      <div className="border-t border-slate-800/60 bg-slate-950/80 backdrop-blur-sm px-4 pt-6 pb-8">
        {(recorderError) && (
          <p className="text-xs text-red-400 text-center mb-3">{recorderError}</p>
        )}

        <div className="flex flex-col items-center gap-6 max-w-lg mx-auto">
          {/* Mode Toggle */}
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => setUseLiveKit(false)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                !useLiveKit
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Standard Voice
            </button>
            <button
              onClick={() => setUseLiveKit(true)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                useLiveKit
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              LiveKit Real-time
            </button>
          </div>

          {useLiveKit ? (
            <LiveKitAudio
              onTranscript={(text) => {
                addMessage({ role: "user", text, timestamp: Date.now(), loading: false });
              }}
              onAgentResponse={(text, audioBase64) => {
                addMessage({
                  role: "assistant",
                  text,
                  timestamp: Date.now(),
                  loading: false,
                  audio_base64: audioBase64 || null,
                });
                if (audioBase64) playAudio(audioBase64);
              }}
              onError={(error) => {
                addMessage({
                  role: "assistant",
                  text: `LiveKit error: ${error}`,
                  timestamp: Date.now(),
                  loading: false,
                });
              }}
            />
          ) : (
            <>
              <VoiceButton
                isRecording={isRecording}
                isProcessing={isProcessing}
                onClick={handleVoiceButtonClick}
                disabled={false}
              />

              <div className="w-full mt-4">
                <TextInput onSend={handleTextSend} disabled={isProcessing || isRecording} />
              </div>
            </>
          )}

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-400 transition-colors"
          >
            <RotateCcw size={12} />
            New conversation
          </button>
        </div>
      </div>
    </div>
  );
}
