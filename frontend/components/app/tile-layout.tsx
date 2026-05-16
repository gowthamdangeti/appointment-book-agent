import React, { useMemo } from 'react';
import { Track } from 'livekit-client';
import { AnimatePresence, motion } from 'motion/react';
import type { Transition } from 'motion/react';
import {
  BarVisualizer,
  type TrackReference,
  useLocalParticipant,
  useVoiceAssistant,
} from '@livekit/components-react';
import { cn } from '@/lib/utils';

const MotionContainer = motion.div;

const ANIMATION_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 675,
  damping: 75,
  mass: 1,
};

export function useLocalTrackRef(source: Track.Source) {
  const { localParticipant } = useLocalParticipant();
  const publication = localParticipant.getTrackPublication(source);
  const trackRef = useMemo<TrackReference | undefined>(
    () => (publication ? { source, participant: localParticipant, publication } : undefined),
    [source, publication, localParticipant]
  );
  return trackRef;
}

interface TileLayoutProps {
  chatOpen: boolean;
}

export function TileLayout({ chatOpen }: TileLayoutProps) {
  const { state: agentState, audioTrack: agentAudioTrack } = useVoiceAssistant();

  return (
    <div className="pointer-events-none fixed inset-x-0 top-8 bottom-32 z-50 md:top-12 md:bottom-40">
      <div className="relative mx-auto h-full max-w-2xl px-4 md:px-0">
        <div className="h-full w-full grid gap-x-2 place-content-center grid-cols-[1fr_1fr] grid-rows-[90px_1fr_90px]">
          <div
            className={cn(
              'grid',
              !chatOpen && 'col-start-1 row-start-1 col-span-2 row-span-3 place-content-center'
            )}
          >
            <AnimatePresence mode="popLayout">
              <MotionContainer
                key="agent"
                layoutId="agent"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: chatOpen ? 1 : 5 }}
                transition={{ ...ANIMATION_TRANSITION, delay: 0 }}
                className={cn(
                  'bg-background aspect-square h-[90px] rounded-md border border-transparent transition-[border,drop-shadow]',
                  chatOpen && 'border-input/50 drop-shadow-lg/10 delay-200'
                )}
              >
                <BarVisualizer
                  barCount={5}
                  state={agentState}
                  options={{ minHeight: 5 }}
                  trackRef={agentAudioTrack}
                  className="flex h-full items-center justify-center gap-1"
                >
                  <span
                    className={cn(
                      'bg-muted min-h-2.5 w-2.5 rounded-full',
                      'origin-center transition-colors duration-250 ease-linear',
                      'data-[lk-muted=true]:bg-muted data-[lk-highlighted=true]:bg-black dark:data-[lk-highlighted=true]:bg-white'
                    )}
                  />
                </BarVisualizer>
              </MotionContainer>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
