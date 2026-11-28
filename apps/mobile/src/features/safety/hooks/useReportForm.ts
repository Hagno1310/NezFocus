import { randomUUID } from 'expo-crypto';
import { useRef, useState } from 'react';
import { reportSubmitRepository } from '../../../data/safety/reportSubmitRepository';
import {
  initialReportForm,
  reportErrorOf,
  reportForm,
  reportRequest,
  type ReportFormEvent,
  type ReportTarget,
} from '../../../domain/safety/reportForm';

// S-MOD-02: the form state and its one request. Offline it goes straight to `error`, never
// the outbox (10 › Không áp dụng `offline`).
export function useReportForm(target: ReportTarget) {
  const [state, setState] = useState(initialReportForm);
  // One Idempotency-Key per body: "Thử lại" of the same report replays it, a changed
  // report is a new request (the backend answers 40907 to a key reused for another body).
  const sent = useRef<{ body: string; key: string } | null>(null);
  const dispatch = (e: ReportFormEvent) => setState((s) => reportForm(s, e));

  const submit = () => {
    const next = reportForm(state, { type: 'submit' });
    setState(next);
    if (state.status === 'sending' || next.status !== 'sending') return;
    const body = reportRequest(target, next);
    const json = JSON.stringify(body);
    if (sent.current?.body !== json)
      sent.current = { body: json, key: randomUUID() };
    reportSubmitRepository.submit(body, sent.current.key).then(
      () => dispatch({ type: 'sent' }),
      (err: unknown) =>
        dispatch({ type: 'failed', error: reportErrorOf(err, target.type) }),
    );
  };

  return { state, dispatch, submit };
}
