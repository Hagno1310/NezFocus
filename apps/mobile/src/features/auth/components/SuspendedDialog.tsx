import { useTranslation } from 'react-i18next';
import {
  suspendedUntilDay,
  type Suspension,
} from '../../../domain/auth/authFlow';
import { ReportReason } from '@nezfocus/shared';
import { Dialog } from '../../../shared/ui/Overlay';
import { Text } from '../../../shared/ui/Text';

const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// 01 S-AUTH-04 `suspended` (REQ-SAFE-02 AC5), also over S-AUTH-03: no mascot, one button. The
// admin's message is its own paragraph, never cut.
export function SuspendedDialog({
  suspension,
  onClose,
}: {
  suspension: Suspension | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  if (!suspension) return null;
  const day = suspendedUntilDay(suspension, zone());
  const reason = ReportReason.safeParse(suspension.reason);
  return (
    <Dialog
      visible
      title={t('auth.suspended.title')}
      confirm={{ label: t('auth.suspended.ok'), onPress: onClose }}
      onDismiss={onClose}
    >
      <Text>
        {day
          ? t('auth.suspended.until', { date: day })
          : t('auth.suspended.forever')}
      </Text>
      {reason.success && (
        <Text weight="600">
          {t('auth.suspended.reason', {
            reason: t(`reportForm.reasons.${reason.data}`),
          })}
        </Text>
      )}
      {suspension.message && (
        <Text color="text-secondary">{suspension.message}</Text>
      )}
    </Dialog>
  );
}
