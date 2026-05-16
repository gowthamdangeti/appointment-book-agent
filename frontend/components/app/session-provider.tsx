import { createContext, useContext, useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { RoomContext } from '@livekit/components-react';
import { APP_CONFIG_DEFAULTS, type AppConfig } from '@/app-config';
import { useRoom } from '@/hooks/useRoom';
import { RoomEvent, Participant, TranscriptionSegment } from 'livekit-client';
import { type Message } from './chat-message';

type StartSessionFn = (values?: Record<string, string>) => void;

const SessionContext = createContext<{
  appConfig: AppConfig;
  isSessionActive: boolean;
  startSession: StartSessionFn;
  endSession: () => void;
  messages: Message[];
  isSpeaking: boolean;
  isUserSpeaking: boolean;
  addMessage: (message: Message) => void;
}>({
  appConfig: APP_CONFIG_DEFAULTS,
  isSessionActive: false,
  startSession: () => {},
  endSession: () => {},
  messages: [],
  isSpeaking: false,
  isUserSpeaking: false,
  addMessage: () => {},
});

interface SessionProviderProps {
  appConfig: AppConfig;
  children: React.ReactNode;
}

export const SessionProvider = ({ appConfig, children }: SessionProviderProps) => {
  const { room, isSessionActive, startSession, endSession } = useRoom(appConfig);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);

  // Track current streaming message ID
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  
  // Track current turn message IDs for transcription (using Ref for sync updates)
  const activeTurnsRef = useRef<Record<string, string>>({});

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => {
      // Deduplicate by ID
      if (prev.some(m => m.id === message.id)) return prev;
      
      // Deduplicate by content and role within a short time window (2 seconds)
      // This prevents duplicates between manual UI entry and incoming transcripts
      const isDuplicateContent = prev.some(m => 
        m.role === message.role && 
        m.content === message.content && 
        Math.abs(m.timestamp.getTime() - message.timestamp.getTime()) < 2000
      );
      if (isDuplicateContent) return prev;

      return [...prev, message];
    });
  }, []);

  useEffect(() => {
    if (!room) return;

    const handleData = (payload: Uint8Array, participant?: Participant) => {
      const decoder = new TextDecoder();
      const text = decoder.decode(payload);
      
      try {
        const data = JSON.parse(text);
        
        if (data.type === 'ai_stream') {
          setMessages((prev) => {
            const existingId = streamingMessageId || data.id;
            const existingIndex = prev.findIndex(m => m.id === existingId);
            
            if (existingIndex !== -1) {
              const updated = [...prev];
              updated[existingIndex] = {
                ...updated[existingIndex],
                content: data.text,
                streaming: true,
                timestamp: new Date()
              };
              return updated;
            }

            // Create new streaming message
            setStreamingMessageId(data.id);
            return [
              ...prev,
              {
                id: data.id,
                role: 'assistant',
                content: data.text,
                streaming: true,
                timestamp: new Date()
              }
            ];
          });
        } else if (data.type === 'ai_response') {
          setMessages((prev) => {
            const existingId = streamingMessageId || data.id;
            const existingIndex = prev.findIndex(m => m.id === existingId);
            
            if (existingIndex !== -1) {
              const updated = [...prev];
              updated[existingIndex] = {
                ...updated[existingIndex],
                content: data.text,
                streaming: false,
                timestamp: new Date()
              };
              setStreamingMessageId(null);
              return updated;
            }
            
            // If somehow we missed the stream, add it now
            setStreamingMessageId(null);
            return [
              ...prev,
              {
                id: data.id,
                role: 'assistant',
                content: data.text,
                streaming: false,
                timestamp: new Date()
              }
            ];
          });
        } else if (data.type === 'transcript') {
          // Deduplicate transcript-based messages
          setMessages((prev) => {
            if (prev.some(m => m.id === data.id)) return prev;
            
            // Ignore if it's an assistant transcript and we're already streaming the response
            if (data.role === 'assistant' && streamingMessageId) return prev;

            return [
              ...prev,
              {
                id: data.id,
                role: data.role,
                content: data.text,
                timestamp: new Date()
              }
            ];
          });
        }
      } catch (e) {
        // Not a JSON message, maybe legacy or other data
      }
    };

    const handleTranscription = (segments: TranscriptionSegment[], participant?: Participant) => {
      if (!participant) return;
      const pId = participant.identity;
      const isAgent = pId === 'agent' || pId === 'appointment-agent' || !participant.isLocal;
      const role = isAgent ? 'assistant' : 'user';

      // Ignore agent transcriptions if we are using ai_stream/ai_response events
      if (isAgent && streamingMessageId) return;

      const fullText = segments.map(s => s.text).join(' ').trim();
      if (!fullText) return;

      setMessages((prev) => {
        const turnId = activeTurnsRef.current[pId];
        const lastMessage = prev[prev.length - 1];

        if (turnId && lastMessage && lastMessage.id === turnId) {
          const updatedMessages = [...prev];
          updatedMessages[updatedMessages.length - 1] = {
            ...lastMessage,
            content: fullText,
            timestamp: new Date()
          };
          return updatedMessages;
        }

        // Generate a more unique ID
        const newTurnId = `turn-${pId}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        activeTurnsRef.current[pId] = newTurnId;

        return [
          ...prev,
          { id: newTurnId, role, content: fullText, timestamp: new Date() }
        ];
      });

      if (segments.every(s => s.final)) {
        setTimeout(() => {
          delete activeTurnsRef.current[pId];
        }, 1500); 
      }
    };

    const handleActiveSpeakers = (speakers: Participant[]) => {
      setIsSpeaking(speakers.some(s => !s.isLocal));
      setIsUserSpeaking(speakers.some(s => s.isLocal));
    };

    room.on(RoomEvent.TranscriptionReceived, handleTranscription);
    room.on(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakers);
    room.on(RoomEvent.DataReceived, handleData);

    return () => {
      room.off(RoomEvent.TranscriptionReceived, handleTranscription);
      room.off(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakers);
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room, streamingMessageId]);

  const contextValue = useMemo(
    () => ({ 
      appConfig, 
      isSessionActive, 
      startSession, 
      endSession, 
      messages, 
      isSpeaking, 
      isUserSpeaking,
      addMessage 
    }),
    [appConfig, isSessionActive, startSession, endSession, messages, isSpeaking, isUserSpeaking, addMessage]
  );

  return (
    <RoomContext.Provider value={room}>
      <SessionContext.Provider value={contextValue}>{children}</SessionContext.Provider>
    </RoomContext.Provider>
  );
};

export function useSession() {
  return useContext(SessionContext);
}
