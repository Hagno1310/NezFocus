import type { Locale } from '../auth/auth.contract.js';
import { callDuration, type CallSystemData } from './call.contract.js';

// C-10 › Tin hệ thống cuộc gọi, worded for the viewer (REQ-MSG-11, CR-25 #1). `caller` is the
// bold part; the line reads `${caller} ${rest}` then " · " and the `callBack` link if any.
// `row` is the last line of DMRow (C-32).
export type CallLine = {
  icon: 'phone-missed' | 'phone-off' | 'phone' | 'video';
  caller: string;
  rest: string;
  callBack: string | null;
  row: string;
};

const WORDS = {
  vi: {
    you: 'Bạn',
    called: 'đã gọi',
    calledVideo: 'đã gọi video',
    missed: 'Cuộc gọi nhỡ',
    declined: 'Cuộc gọi bị từ chối',
    failed: 'Không kết nối được',
    call: 'Cuộc gọi',
    videoCall: 'Cuộc gọi video',
    callBack: 'Gọi lại',
  },
  en: {
    you: 'You',
    called: 'called',
    calledVideo: 'video called',
    missed: 'Missed call',
    declined: 'Call declined',
    failed: "Couldn't connect",
    call: 'Call',
    videoCall: 'Video call',
    callBack: 'Call back',
  },
} as const satisfies Record<Locale, Record<string, string>>;

export function callLine(
  data: CallSystemData,
  viewerId: string,
  callerName: string,
  locale: Locale,
): CallLine {
  const w = WORDS[locale];
  const caller = data.caller_id === viewerId ? w.you : callerName;
  const verb = data.has_video ? w.calledVideo : w.called;
  if (data.status === 'ended') {
    const length = callDuration(data.duration_seconds ?? 0, locale);
    return {
      icon: data.has_video ? 'video' : 'phone',
      caller,
      rest: `${verb} · ${length}`,
      callBack: null,
      row: `${data.has_video ? w.videoCall : w.call} · ${length}`,
    };
  }
  const outcome = w[data.status]; // failed: never a duration (DMVC-01 AC6)
  return {
    icon: data.status === 'missed' ? 'phone-missed' : 'phone-off',
    caller,
    rest: `${verb} · ${outcome}`,
    callBack: w.callBack,
    row: outcome,
  };
}
