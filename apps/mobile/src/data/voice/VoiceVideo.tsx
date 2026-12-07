import { VideoView } from '@livekit/react-native';
import {
  RoomEvent,
  Track,
  TrackEvent,
  createLocalVideoTrack,
  type LocalVideoTrack,
  type Room,
  type VideoTrack,
} from 'livekit-client';
import {
  useCallback,
  useEffect,
  useReducer,
  useState,
  useSyncExternalStore,
} from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { useStore } from 'zustand';
import { voiceStore } from '../../domain/voice/voiceSession';
import { liveKitClient } from '.';

const TRACK_EVENTS = [
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
  RoomEvent.ParticipantConnected,
  RoomEvent.ParticipantDisconnected,
] as const;

type RoomSource = { room(): Room | null };

function cameraOf(source: RoomSource, userId: string): VideoTrack | undefined {
  const room = source.room();
  if (!room) return undefined;
  const who =
    room.localParticipant.identity === userId
      ? room.localParticipant
      : room.remoteParticipants.get(userId);
  const pub = who?.getTrackPublication(Track.Source.Camera);
  return pub && !pub.isMuted ? pub.videoTrack : undefined;
}

// C-07 `video`: someone's camera in the room (mine mirrored), or nothing → the avatar shows.
// A DM call has its own LiveKit client (S-CALL-01): `source` + its `link`.
export function useCameraTrack(
  userId: string,
  call?: { source: RoomSource; link: string },
) {
  // A new LiveKit room after a reconnect: listen to that one.
  const roomLink = useStore(voiceStore, (s) => s.call?.link);
  const link = call ? call.link : roomLink;
  const source = call?.source ?? liveKitClient;
  const subscribe = useCallback(
    (onChange: () => void) => {
      const room = source.room();
      TRACK_EVENTS.forEach((e) => room?.on(e, onChange));
      return () => TRACK_EVENTS.forEach((e) => room?.off(e, onChange));
    },
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- `link` picks the current room
    [link, source],
  );
  return useSyncExternalStore(subscribe, () => cameraOf(source, userId));
}

export function ParticipantVideo({
  userId,
  mirror = false,
  zOrder,
  call,
}: {
  userId: string;
  mirror?: boolean;
  // Android: a video over another video needs 1 to draw on top (it then ignores rounded corners).
  zOrder?: number;
  call?: { source: RoomSource; link: string };
}) {
  const track = useCameraTrack(userId, call);
  // Flipping restarts the same track: redraw so the mirror follows the camera.
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (!mirror || !track) return;
    track.on(TrackEvent.Restarted, redraw);
    return () => {
      track.off(TrackEvent.Restarted, redraw);
    };
  }, [track, mirror]);
  if (!track) return null;
  // Back camera is never mirrored.
  const back =
    (track as LocalVideoTrack).constraints?.facingMode === 'environment';
  return (
    <VideoView
      videoTrack={track}
      style={StyleSheet.absoluteFill}
      objectFit="cover"
      mirror={mirror && !back}
      zOrder={zOrder}
    />
  );
}

// S-ROOM-01 preview tile and `camera-self-preview`: my front camera, mirrored, sent to nobody.
export function CameraPreview({ style }: { style?: ViewStyle }) {
  const [track, setTrack] = useState<LocalVideoTrack | null>(null);
  useEffect(() => {
    let alive = true;
    let made: LocalVideoTrack | null = null;
    createLocalVideoTrack({ facingMode: 'user' }).then(
      (t) => {
        if (!alive) return t.stop();
        made = t;
        setTrack(t);
      },
      () => {},
    );
    return () => {
      alive = false;
      made?.stop();
    };
  }, []);
  if (!track) return null;
  return (
    <VideoView
      videoTrack={track}
      style={style ?? StyleSheet.absoluteFill}
      objectFit="cover"
      mirror
    />
  );
}
