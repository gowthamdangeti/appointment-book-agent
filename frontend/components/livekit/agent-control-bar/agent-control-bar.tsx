'use client';

import { type HTMLAttributes, useCallback, useEffect, useRef, useState } from 'react';
import { Track } from 'livekit-client';
import { PhoneDisconnectIcon, Microphone } from '@phosphor-icons/react/dist/ssr';
import { useSession } from '@/components/app/session-provider';
import { TrackToggle } from './track-toggle';
import { Button } from '@/components/livekit/button';
import { cn } from '@/lib/utils';

export interface ControlBarControls {
  leave?: boolean;
  camera?: boolean;
  microphone?: boolean;
  screenShare?: boolean;
  chat?: boolean;
}

export interface UseInputControlsProps {
  saveUserChoices?: boolean;
}

export interface AgentControlBarProps extends UseInputControlsProps {
  controls?: ControlBarControls;
  onDisconnect?: () => void;
  onChatOpenChange?: (open: boolean) => void;
  onDeviceError?: (error: { source: Track.Source; error: Error }) => void;
  chatOpen?: boolean;
  autoEnableVideo?: boolean;
  onAutoEnableVideo?: () => void;
  autoEnableMic?: boolean;
  onAutoEnableMic?: () => void;
}

export function AgentControlBar({
  controls,
  saveUserChoices = true,
  className,
  onDisconnect,
  autoEnableMic,
  onAutoEnableMic,
  chatOpen,
  onChatOpenChange,
  autoEnableVideo,
  onAutoEnableVideo,
  onDeviceError,
  ...props
}: AgentControlBarProps & HTMLAttributes<HTMLDivElement>) {
  const { isSessionActive, endSession } = useSession();
  const hasAttemptedAutoEnableMic = useRef(false);

  const { microphoneToggle, handleMicrophoneDeviceSelectError } = useInputControls({
    onDeviceError,
    saveUserChoices,
  });

  useEffect(() => {
    if (autoEnableMic !== undefined && isSessionActive && !hasAttemptedAutoEnableMic.current) {
      hasAttemptedAutoEnableMic.current = true;
      const setInitialState = () => {
        microphoneToggle.toggle(autoEnableMic).catch((err) => {
          console.warn('Auto-control mic retry failed', err);
        });
      };
      setInitialState();
      const t1 = setTimeout(setInitialState, 1000);
      const t2 = setTimeout(setInitialState, 3000);
      onAutoEnableMic?.();
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [autoEnableMic, isSessionActive, microphoneToggle, onAutoEnableMic]);

  const handleDisconnect = useCallback(async () => {
    endSession();
    onDisconnect?.();
  }, [endSession, onDisconnect]);

  const visibleControls = {
    leave: controls?.leave ?? true,
    microphone: controls?.microphone ?? true,
  };

  return (
    <div
      aria-label="Voice assistant controls"
      className={cn(
        'bg-background border-input/50 dark:border-muted flex flex-col rounded-[31px] border p-3 drop-shadow-md/3',
        className
      )}
      {...props}
    >
      <div className="flex gap-1">
        <div className="flex grow gap-1">
          {visibleControls.microphone && (
            <TrackToggle
              size="icon"
              variant="secondary"
              aria-label="Toggle microphone"
              source={Track.Source.Microphone}
              pressed={microphoneToggle.enabled}
              disabled={microphoneToggle.pending}
              onPressedChange={microphoneToggle.toggle}
              onMediaDeviceError={handleMicrophoneDeviceSelectError}
            >
              <Microphone weight="bold" />
            </TrackToggle>
          )}
        </div>
        {visibleControls.leave && (
          <Button
            variant="destructive"
            onClick={handleDisconnect}
            disabled={!isSessionActive}
            className="font-mono"
          >
            <PhoneDisconnectIcon weight="bold" />
            <span className="hidden md:inline">END CALL</span>
            <span className="inline md:hidden">END</span>
          </Button>
        )}
      </div>
    </div>
  );
}

function useInputControls({ onDeviceError, saveUserChoices }: UseInputControlsProps) {
  const [microphoneEnabled, setMicrophoneEnabled] = useState(false);
  const [microphonePending, setMicrophonePending] = useState(false);

  const toggleMic = useCallback(async (enabled: boolean) => {
    setMicrophonePending(true);
    try {
      setMicrophoneEnabled(enabled);
    } finally {
      setMicrophonePending(false);
    }
  }, []);

  const handleMicrophoneDeviceSelectError = useCallback(
    (error: Error) => {
      onDeviceError?.({ source: Track.Source.Microphone, error });
    },
    [onDeviceError]
  );

  return {
    microphoneToggle: { enabled: microphoneEnabled, pending: microphonePending, toggle: toggleMic },
    handleMicrophoneDeviceSelectError,
  };
}
