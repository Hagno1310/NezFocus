import type { ReactNode } from 'react';
import { useStore } from 'zustand';
import { voiceStore } from '../../../domain/voice/voiceSession';

// Reads one person's speaking state, so only their tile redraws when it changes.
export function SpeakingOf({
  userId,
  children,
}: {
  userId: string;
  children: (speaking: boolean) => ReactNode;
}) {
  const speaking = useStore(voiceStore, (s) => s.speaking.includes(userId));
  return children(speaking);
}
