'use client';

import { Track } from 'livekit-client';
import { useLocalParticipant } from '@livekit/components-react';
import { Microphone, MicrophoneSlash } from '@phosphor-icons/react/dist/ssr';
import { Toggle } from '@/components/livekit/toggle';
import { cn } from '@/lib/utils';

interface TrackToggleProps {
  source: Track.Source;
  pressed?: boolean;
  disabled?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  onMediaDeviceError?: (error: Error) => void;
  children?: React.ReactNode;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  variant?: 'default' | 'secondary';
  'aria-label'?: string;
}

export function TrackToggle({
  source,
  pressed,
  disabled,
  onPressedChange,
  onMediaDeviceError,
  children,
  size = 'icon',
  variant = 'secondary',
  ...props
}: TrackToggleProps) {
  const { localParticipant } = useLocalParticipant();
  const publication = localParticipant.getTrackPublication(source);
  const isMuted = publication?.isMuted ?? true;

  const handleClick = async () => {
    const newState = !isMuted;
    try {
      if (source === Track.Source.Microphone) {
        await localParticipant.setMicrophoneEnabled(!newState);
      }
      onPressedChange?.(!newState);
    } catch (error) {
      onMediaDeviceError?.(error as Error);
    }
  };

  const icon = source === Track.Source.Microphone ? (
    isMuted ? (
      <MicrophoneSlash weight="bold" />
    ) : (
      <Microphone weight="bold" />
    )
  ) : null;

  return (
    <Toggle
      size={size}
      variant={variant}
      pressed={!isMuted}
      disabled={disabled}
      onPressedChange={handleClick}
      {...props}
    >
      {children || icon}
    </Toggle>
  );
}
