import React, { useEffect, useState, useRef } from 'react';
import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react';

export default function LiveKitAudio({ onTranscript, onAgentResponse, onError }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState('disconnected');
  
  const roomRef = useRef(null);
  const audioTrackRef = useRef(null);

  const connectToRoom = async () => {
    try {
      setStatus('connecting...');
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
      
      // Get token from backend
      const response = await fetch(`${API_BASE_URL}/api/livekit/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_name: 'appointment-room',
          participant_name: `user-${Math.random().toString(36).substr(2, 9)}`,
        }),
      });
      
      if (!response.ok) throw new Error('Failed to get token');
      const data = await response.json;
      
      // Import livekit-client dynamically
      const { Room, RoomEvent, TrackKind } = await import('livekit-client');
      
      const room = new Room();
      roomRef.current = room;
      
      // Handle room events
      room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
        console.log('Track subscribed:', track.kind);
        if (track.kind === TrackKind.AUDIO) {
          track.attach();
        }
      });
      
      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        console.log('Track unsubscribed');
        track.detach();
      });
      
      room.on(RoomEvent.Disconnected, () => {
        console.log('Room disconnected');
        setIsConnected(false);
        setStatus('disconnected');
      });
      
      room.on(RoomEvent.Reconnecting, () => {
        setStatus('reconnecting...');
      });
      
      room.on(RoomEvent.Reconnected, () => {
        setStatus('connected');
      });
      
      // Connect to room
      await room.connect(data.livekit_url, data.token);
      setIsConnected(true);
      setStatus('connected');
      
      // Publish microphone track
      const tracks = await room.localParticipant.createTracks({
        audio: true,
        video: false,
      });
      
      if (tracks[0]) {
        await room.localParticipant.publishTrack(tracks[0]);
        audioTrackRef.current = tracks[0];
      }
      
    } catch (error) {
      console.error('LiveKit connection error:', error);
      setStatus('error: ' + error.message);
      onError?.(error.message);
    }
  };

  const disconnectFromRoom = async () => {
    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
      audioTrackRef.current = null;
      setIsConnected(false);
      setStatus('disconnected');
    }
  };

  const toggleMute = () => {
    if (audioTrackRef.current) {
      if (isMuted) {
        audioTrackRef.current.unmute();
        setIsMuted(false);
      } else {
        audioTrackRef.current.mute();
        setIsMuted(true);
      }
    }
  };

  useEffect(() => {
    return () => {
      disconnectFromRoom();
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
      <div className="text-sm text-slate-400 font-medium">
        LiveKit Real-time Audio
      </div>
      
      <div className="text-xs text-slate-500">
        Status: <span className={status === 'connected' ? 'text-green-400' : 'text-slate-400'}>{status}</span>
      </div>
      
      <div className="flex gap-3">
        {!isConnected ? (
          <button
            onClick={connectToRoom}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <Phone size={18} />
            <span className="text-sm font-medium">Connect</span>
          </button>
        ) : (
          <button
            onClick={disconnectFromRoom}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            <PhoneOff size={18} />
            <span className="text-sm font-medium">Disconnect</span>
          </button>
        )}
        
        {isConnected && (
          <button
            onClick={toggleMute}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              isMuted 
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
            <span className="text-sm font-medium">{isMuted ? 'Unmute' : 'Mute'}</span>
          </button>
        )}
      </div>
      
      <div className="text-xs text-slate-500 text-center max-w-xs">
        Speak naturally. The AI will process your audio in real-time with VAD, interruption handling, and turn detection.
      </div>
    </div>
  );
}
