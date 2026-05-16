'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Room, RoomEvent } from 'livekit-client';
import { AppConfig } from '@/app-config';

export function useRoom(appConfig: AppConfig) {
  const aborted = useRef(false);
  const room = useMemo(() => new Room(), []);
  const [isSessionActive, setIsSessionActive] = useState(false);

  useEffect(() => {
    const onDisconnected = () => setIsSessionActive(false);
    room.on(RoomEvent.Disconnected, onDisconnected);
    return () => {
      room.off(RoomEvent.Disconnected, onDisconnected);
    };
  }, [room]);

  useEffect(() => {
    return () => {
      aborted.current = true;
      room.disconnect();
    };
  }, [room]);

  const startSession = useCallback(
    async (variables?: Record<string, string>) => {
      try {
        if (room.state !== 'disconnected') {
          console.warn('[useRoom] Room already connected or connecting');
          return;
        }

        setIsSessionActive(true);

        const payload = {
          room_name: 'appointment-room',
          participant_name: 'user',
          variables: variables ?? {},
          agent_name: appConfig.agentName ?? 'appointment-agent',
        };

        console.log('[useRoom] Connecting to token server...', payload);

        const res = await fetch(
          process.env.NEXT_PUBLIC_TOKEN_SERVER_URL ?? 'http://localhost:5001/token',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );

        if (!res.ok) {
          throw new Error(`Failed to fetch token (${res.status})`);
        }

        const { token, livekit_url } = await res.json();
        console.log('[useRoom] Token received, connecting to LiveKit...');

        await room.connect(livekit_url, token);
        console.log('[useRoom] Connected to LiveKit room');

        await room.localParticipant.setMicrophoneEnabled(true);
        console.log('[useRoom] Microphone enabled');
      } catch (error: any) {
        if (aborted.current) return;
        console.error('[useRoom] Error:', error);
        setIsSessionActive(false);
        alert(`Connection error: ${error.message}`);
      }
    },
    [room, appConfig]
  );

  const endSession = useCallback(() => {
    setIsSessionActive(false);
    room.disconnect();
  }, [room]);

  return { room, isSessionActive, startSession, endSession };
}
