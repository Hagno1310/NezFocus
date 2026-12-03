import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import { noteParts } from '../../../domain/reports/caseText';
import styles from './CasePage.module.css';

export type LeaveGuard = (to: string, e: MouseEvent) => void;

// A note with its "#23" turned into links to that case (C-50 Receipt, C-56).
export function NoteText({
  note,
  onLeave,
}: {
  note: string;
  onLeave?: LeaveGuard;
}) {
  return (
    <>
      {noteParts(note).map((part, i) =>
        part.caseNo ? (
          <Link
            key={i}
            to={`/reports/${part.caseNo}`}
            className={styles.link}
            onClick={(e) => onLeave?.(`/reports/${part.caseNo}`, e)}
          >
            {part.text}
          </Link>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}
