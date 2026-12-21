import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { pendingLink } from '../../data/links';
import type { LinkTarget } from '../../domain/links/pendingLink';
import { sessionStore } from '../../domain/session/sessionStore';

// SRS 7.3.5 (22/12/2026, #193): a link opened before signing in waits for the sign-in (App.tsx
// watchPendingLink) instead of claiming "chỉ dành cho thành viên"; this screen steps aside.
export function useSignedOutLink(
  target: LinkTarget,
  navigation: NavigationProp<ParamListBase>,
) {
  const status = useStore(sessionStore, (s) => s.status);
  const signedIn = status === 'signed-in';
  const key = JSON.stringify(target);
  useEffect(() => {
    if (signedIn) return;
    void pendingLink.keep(JSON.parse(key) as LinkTarget);
    if (navigation.canGoBack()) navigation.goBack();
    else
      navigation.reset({
        index: 0,
        routes: [
          { name: status === 'incomplete' ? 'CompleteAccount' : 'Welcome' },
        ],
      });
  }, [key, navigation, signedIn, status]);
  return signedIn;
}
