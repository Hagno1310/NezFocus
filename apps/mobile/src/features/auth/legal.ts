import { APP_LINK_ORIGIN } from '@nezfocus/shared';

// NFR-PRIV-01: the backend serves both pages on the app-link host (DEC-45); opened in the
// external browser (decided 08/11/2026), an in-app browser needs a native rebuild.
export const legalUrl = (page: 'terms' | 'privacy', lang: string) =>
  `${APP_LINK_ORIGIN}/${page}${lang === 'en' ? '?lang=en' : ''}`;
