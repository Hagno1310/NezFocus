import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock3, LoaderCircle } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, StyleSheet, View } from 'react-native';
import type { RootStackParamList } from '../../../app/navigation/RootNavigator';
import {
  countdownText,
  secondsLeft,
  type CodeErrorState,
  type Suspension,
} from '../../../domain/auth/authFlow';
import { space } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { CodeInput } from '../../../shared/ui/CodeInput';
import { SystemBanner } from '../../../shared/ui/Feedback';
import { FormMessage } from '../../../shared/ui/FormMessage';
import { Text } from '../../../shared/ui/Text';
import { useAuthFlow } from '../authFlowStore';
import { AuthScreen, InlineLink } from '../components/AuthScreen';
import { breakableEmail } from '../format';
import {
  showErrorToast,
  showResentToast,
  useSendCode,
  useVerifyCode,
} from '../hooks/useAuthActions';
import { useNow, useOnline } from '../hooks/useAuthForm';
import { PendingDeletionDialog } from '../components/PendingDeletionDialog';
import { SuspendedDialog } from '../components/SuspendedDialog';

type Props = NativeStackScreenProps<RootStackParamList, 'EnterCode'>;

// S-AUTH-03: one screen for sign-up and OTP sign-in. Nothing is stored locally: a killed app
// reopens on S-AUTH-01 (AUTH-13).
export function EnterCodeScreen({ navigation, route }: Props) {
  const { email, from } = route.params;
  const { t } = useTranslation();
  const online = useOnline();
  const resendAt = useAuthFlow((s) =>
    s.sentCode?.email === email ? s.sentCode.resendAt : 0,
  );
  const now = useNow(resendAt);
  const wait = secondsLeft(resendAt, now);
  const [code, setCode] = useState('');
  const [error, setError] = useState<CodeErrorState | null>(null);
  // rate-limited: 10 codes today; the code already sent can still be entered (AUTH-13 AC6).
  const [resendBlocked, setResendBlocked] = useState(false);
  const [suspension, setSuspension] = useState<Suspension | null>(null);

  const verifier = useVerifyCode(email, from);
  const verify = {
    pending: verifier.pending,
    run: async (value: string) => {
      const result = await verifier.run(value);
      if (!result || result.ok) return;
      // 01 S-AUTH-03 `suspended`: the dialog of S-AUTH-04; the boxes are cleared.
      if (result.error.kind === 'suspended') {
        setSuspension(result.error.suspension);
        setCode('');
        return;
      }
      if (result.error.kind === 'other') {
        showErrorToast('other');
        setCode('');
        return;
      }
      if (result.error.kind === 'network') Keyboard.dismiss();
      setError(result.error);
    },
  };

  const sender = useSendCode();
  const resend = {
    pending: sender.pending,
    run: async () => {
      const result = await sender.run(email, true);
      if (!result) return;
      if (result.ok) {
        setCode('');
        setError(null);
        showResentToast(email);
        return;
      }
      const { kind } = result.error;
      if (kind === 'rate-limited') setResendBlocked(true);
      else if (kind === 'network' || kind === 'other') showErrorToast(kind);
    },
  };

  // too-many-attempts / code-expired: the code is gone, only a new one helps.
  const needsNewCode =
    error?.kind === 'too-many-attempts' || error?.kind === 'code-expired';
  const message = !online
    ? { tone: 'info' as const, text: t('auth.enterCode.offline') }
    : verify.pending
      ? {
          tone: 'info' as const,
          icon: LoaderCircle,
          text: t('auth.enterCode.verifying'),
        }
      : error?.kind === 'code-wrong'
        ? {
            tone: 'error' as const,
            text: t('auth.enterCode.wrong', { count: error.attemptsLeft }),
          }
        : error?.kind === 'too-many-attempts'
          ? { tone: 'error' as const, text: t('auth.enterCode.tooMany') }
          : error?.kind === 'code-expired'
            ? { tone: 'error' as const, text: t('auth.enterCode.expired') }
            : error?.kind === 'network'
              ? {
                  tone: 'error' as const,
                  text: t('auth.enterCode.networkError'),
                }
              : resendBlocked
                ? {
                    tone: 'info' as const,
                    icon: Clock3,
                    text: t('auth.enterCode.rateLimited'),
                  }
                : null;

  return (
    <AuthScreen
      title={t('auth.enterCode.title')}
      onBack={navigation.goBack}
      banner={!online && <SystemBanner kind="offline" />}
    >
      <View style={styles.sentTo}>
        <View>
          <Text color="text-secondary">{t('auth.enterCode.sentTo')}</Text>
          <Text weight="600">{breakableEmail(email)}</Text>
        </View>
        <InlineLink
          center={false}
          size="label"
          link={t('auth.enterCode.changeEmail')}
          onPress={navigation.goBack}
        />
      </View>
      <CodeInput
        value={code}
        onChange={(next) => {
          setCode(next);
          if (error?.kind === 'code-wrong' || error?.kind === 'network')
            setError(null);
        }}
        onComplete={(full) => void verify.run(full)}
        error={error?.kind === 'code-wrong'}
        verifying={verify.pending}
        disabled={!online || needsNewCode}
      />
      {message && <FormMessage {...message} />}
      {error?.kind === 'network' && (
        <Button
          size="L"
          variant="secondary"
          fullWidth
          label={t('auth.enterCode.retry')}
          loading={verify.pending}
          onPress={() => void verify.run(code)}
        />
      )}
      <Text variant="label" color="text-tertiary">
        {t('auth.enterCode.hint')}
      </Text>
      {/* S-AUTH-03 too-many-attempts / code-expired: the button takes the "Gửi lại mã" slot, below the hint. */}
      {needsNewCode && (
        <Button
          size="L"
          variant="secondary"
          fullWidth
          label={t('auth.enterCode.sendNew')}
          loading={resend.pending}
          disabled={!online || resendBlocked || wait > 0}
          onPress={() => void resend.run()}
        />
      )}
      {(!needsNewCode || wait > 0) && (
        <InlineLink
          center={false}
          prefix={t('auth.enterCode.noCode')}
          link={
            wait > 0
              ? t('auth.enterCode.resendIn', { time: countdownText(wait) })
              : t('auth.enterCode.resend')
          }
          disabled={!online || wait > 0 || resendBlocked || resend.pending}
          onPress={() => void resend.run()}
        />
      )}
      <View style={styles.gapTop}>
        <InlineLink
          center={false}
          link={t('auth.enterCode.usePassword')}
          onPress={() =>
            navigation.popTo('SignIn', { mode: 'password', email })
          }
        />
      </View>
      {/* AUTH-10 AC4 by OTP: the dialog over S-AUTH-03; "Để sau" → S-AUTH-04 OTP mode. */}
      <PendingDeletionDialog
        onLater={(mode, email) => navigation.popTo('SignIn', { mode, email })}
      />
      <SuspendedDialog
        suspension={suspension}
        onClose={() => setSuspension(null)}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  gapTop: { marginTop: space[2] },
  sentTo: { gap: space[2] },
});
