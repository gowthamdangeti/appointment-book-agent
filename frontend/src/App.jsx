import { useState, useEffect, useRef } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useRoomContext,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { Mic, MicOff, Phone, PhoneOff, Volume2 } from "lucide-react";

function VoiceAssistantUI() {
  const room = useRoomContext();
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [agentSpeaking, setAgentSpeaking] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const audioLevelRef = useRef(0);

  const tracks = useTracks(
    [Track.Source.Microphone],
    { onlySubscribed: false }
  );

  useEffect(() => {
    if (!room) return;

    const handleConnected = () => {
      setIsConnected(true);
      setConnectionStatus("connected");
    };

    const handleDisconnected = () => {
      setIsConnected(false);
      setConnectionStatus("disconnected");
    };

    const handleTrackSubscribed = (track, publication, participant) => {
      if (track.kind === Track.Kind.Audio && participant.isAgent) {
        setAgentSpeaking(true);
      }
    };

    const handleTrackUnsubscribed = (track, publication, participant) => {
      if (track.kind === Track.Kind.Audio && participant.isAgent) {
        setAgentSpeaking(false);
      }
    };

    room.on("connected", handleConnected);
    room.on("disconnected", handleDisconnected);
    room.on("trackSubscribed", handleTrackSubscribed);
    room.on("trackUnsubscribed", handleTrackUnsubscribed);

    return () => {
      room.off("connected", handleConnected);
      room.off("disconnected", handleDisconnected);
      room.off("trackSubscribed", handleTrackSubscribed);
      room.off("trackUnsubscribed", handleTrackUnsubscribed);
    };
  }, [room]);

  useEffect(() => {
    if (room) {
      room.localParticipant.setMicrophoneEnabled(true);
    }
  }, [room]);

  const toggleMute = () => {
    if (room) {
      room.localParticipant.setMicrophoneEnabled(!isMuted);
      setIsMuted(!isMuted);
    }
  };

  const disconnect = () => {
    if (room) {
      room.disconnect();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 text-white">
      {/* Voice Orb */}
      <div className="relative mb-8">
        <div
          className={`w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center transition-all duration-300 ${
            agentSpeaking ? "animate-pulse scale-110 shadow-lg shadow-blue-500/50" : ""
          } ${isSpeaking ? "scale-95" : "scale-100"}`}
        >
          <Volume2 className="w-16 h-16 text-white" />
        </div>
        {agentSpeaking && (
          <div className="absolute inset-0 rounded-full bg-blue-500/30 animate-ripple" />
        )}
      </div>

      {/* Status */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold mb-2">Appointment Assistant</h1>
        <p className="text-gray-400 text-sm">
          Status:{" "}
          <span
            className={
              connectionStatus === "connected"
                ? "text-green-400"
                : "text-yellow-400"
            }
          >
            {connectionStatus}
          </span>
        </p>
        {agentSpeaking && (
          <p className="text-blue-400 text-sm mt-1">Agent is speaking...</p>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        <button
          onClick={toggleMute}
          disabled={!isConnected}
          className={`p-4 rounded-full transition-all ${
            isMuted
              ? "bg-red-600 hover:bg-red-700"
              : "bg-blue-600 hover:bg-blue-700"
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        <button
          onClick={disconnect}
          disabled={!isConnected}
          className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>

      {/* Instructions */}
      <div className="mt-8 text-center text-gray-500 text-sm max-w-md">
        <p>Speak naturally to book appointments.</p>
        <p className="mt-1">The agent will collect your name, email, and preferred time.</p>
      </div>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch token from backend
    fetch("http://localhost:5001/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room_name: "appointment-room",
        participant_name: "user",
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setToken(data.token);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to get token:", err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
          <p>Connecting to appointment assistant...</p>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
        <p className="text-red-400">Failed to connect. Please try again.</p>
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={import.meta.env.VITE_LIVEKIT_URL}
      connect={true}
      audio={true}
      video={false}
      data-lk-theme="default"
    >
      <RoomAudioRenderer />
      <VoiceAssistantUI />
    </LiveKitRoom>
  );
}

export default App;
