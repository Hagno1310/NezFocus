import { randomUUID } from 'expo-crypto';
import { useEffect, useRef, useState } from 'react';
import { reportRepository } from '../../../data/safety';
import {
  initialReportForm,
  reportErrorOf,
  reportForm,
  reportRequest,
  type ReportFormEvent,
  type ReportTarget,
} from '../../../domain/safety/reportForm';

// 10 › Không áp dụng `offline`: a report offline goes straight to `error`, never the outbox.
export function useReportForm(target: ReportTarget) {
  const [state, setState] = useState(initialReportForm);
  // One Idempotency-Key per body: the backend answers 40907 to a key reused for another body.
  const sent = useRef<{ body: string; key: string } | null>(null);
  const dispatch = (e: ReportFormEvent) => setState((s) => reportForm(s, e));
  const submit = () => dispatch({ type: 'submit' });

  // The reducer freezes the state while `sending`, so a double press sends once.
  useEffect(() => {
    if (state.status !== 'sending') return;
    const body = reportRequest(target, state);
    const json = JSON.stringify(body);
    if (sent.current?.body !== json)
      sent.current = { body: json, key: randomUUID() };
    reportRepository.submit(body, sent.current.key).then(
      () => setState((s) => reportForm(s, { type: 'sent' })),
      (err: unknown) =>
        setState((s) =>
          reportForm(s, {
            type: 'failed',
            error: reportErrorOf(err, target.type),
          }),
        ),
    );
  }, [state, target]);

  return { state, dispatch, submit };
}
