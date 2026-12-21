import { existsSync } from 'node:fs';
import type { ExpoConfig } from 'expo/config';

// DEC-02 / ADR-02: dev build + CNG. android/ is generated — configure native here or via plugins/.
// Android only (SRS v1.3, DEC-30).

// DEC-45: APP_LINK_HOST of @nezfocus/shared (the config loader cannot import the ESM package);
// appLinks.spec.ts keeps the two equal.
export const appLinkHost = 'nezfocus.campusgig.tech';

// SRS 9.6 pilot build (P4-B2.1): release builds refuse cleartext http, so a preview without the EAS variable would ship calling localhost.
const easProfile =
  process.env.EAS_BUILD === 'true' ? process.env.EAS_BUILD_PROFILE : undefined;
if (
  easProfile &&
  easProfile !== 'development' &&
  !process.env.EXPO_PUBLIC_API_URL?.startsWith('https://')
) {
  throw new Error(
    `EXPO_PUBLIC_API_URL must be an https URL for the "${easProfile}" build. Set it once: ` +
      `npx eas-cli env:create --environment ${easProfile} --name EXPO_PUBLIC_API_URL ` +
      '--value https://<API_DOMAIN>/api/v1 --visibility plaintext (docs/getting-started.md 9.6).',
  );
}

// DESIGN.md › Typography: weights in use. One family per font so `fontWeight` picks the face;
// the family names must match `fontFamily` in src/shared/theme/tokens.ts.
const googleFont = (
  fontFamily: string,
  pkg: string,
  file: string,
  weights: [number, string][],
) => ({
  fontFamily,
  fontDefinitions: weights.map(([weight, name]) => ({
    path: require.resolve(
      `@expo-google-fonts/${pkg}/${weight}${name}/${file}_${weight}${name}.ttf`,
    ),
    weight,
  })),
});
const fonts = [
  googleFont('Be Vietnam Pro', 'be-vietnam-pro', 'BeVietnamPro', [
    [400, 'Regular'],
    [500, 'Medium'],
    [600, 'SemiBold'],
    [700, 'Bold'],
    [800, 'ExtraBold'],
  ]),
  googleFont('Unbounded', 'unbounded', 'Unbounded', [
    [500, 'Medium'],
    [600, 'SemiBold'],
  ]),
  googleFont('JetBrains Mono', 'jetbrains-mono', 'JetBrainsMono', [
    [400, 'Regular'],
    [700, 'Bold'],
  ]),
];
const config: ExpoConfig = {
  name: 'NezFocus',
  slug: 'nezfocus',
  owner: 'hagnovn',
  scheme: 'nezfocus',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  android: {
    package: 'app.nezfocus',
    // REQ-NOTIF-02 (CR-28 #35): Firebase config for FCM, gitignored. EAS builds get it from the
    // file variable GOOGLE_SERVICES_JSON; without it the build has no push (token calls fail).
    googleServicesFile:
      process.env.GOOGLE_SERVICES_JSON ??
      (existsSync('./google-services.json')
        ? './google-services.json'
        : undefined),
    adaptiveIcon: {
      backgroundColor: '#547FE4',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    // NFR-MOB-14: predictive back preview on Android 14+.
    predictiveBackGestureEnabled: true,
    // SRS 7.3.6: phase-change notifications on time (Android 12+ asks the user; 14+ starts off).
    permissions: ['android.permission.SCHEDULE_EXACT_ALARM'],
    // NFR-MOB-11: the Expo template's overlay and androidx.biometric's (via expo-secure-store) are
    // never used; the dev client keeps them. List: docs/phat-hanh-android.md.
    blockedPermissions:
      easProfile && easProfile !== 'development'
        ? [
            'android.permission.SYSTEM_ALERT_WINDOW',
            'android.permission.USE_BIOMETRIC',
            'android.permission.USE_FINGERPRINT',
          ]
        : [],
    // REQ-SRV-07 AC1: https://<APP_LINK_HOST>/invite/<code> opens the app (verified against
    // /.well-known/assetlinks.json, ANDROID_CERT_SHA256 on the backend). Dev: nezfocus://invite/<code>.
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [
          { scheme: 'https', host: appLinkHost, pathPrefix: '/invite/' },
          // MSG-05 CR-19: message / channel links (needs a dev client rebuild).
          { scheme: 'https', host: appLinkHost, pathPrefix: '/channels/' },
          { scheme: 'https', host: appLinkHost, pathPrefix: '/dm/' },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },
  platforms: ['android'],
  plugins: [
    'expo-dev-client',
    'expo-localization',
    'expo-secure-store',
    // Camera for "Chụp ảnh mới" (S-ME-01) and "Chụp ảnh" (S-HOME-05); the photo picker needs
    // no permission.
    'expo-image-picker',
    'expo-image', // chat images and the viewer (REQ-MSG-04, S-HOME-11)
    // S-TASK-03 `date-picker` / `time-picker`: the Android dialogs (`OS/DatePicker`, `OS/TimePicker`).
    '@react-native-community/datetimepicker',
    // DESIGN.md › Logo › Splash. imageWidth 77 → N 64dp tall in Android 12's 240/288 icon slot;
    // keep in sync with SPLASH_LOGO_HEIGHT in src/shared/ui/Splash.tsx.
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 77,
        backgroundColor: '#F6F8FE',
        dark: { backgroundColor: '#11162A' },
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/android-icon-monochrome.png',
        color: '#547FE4',
        // DESIGN.md › Âm thanh: copied to res/raw; phase_alert is the "Nhắc học tập" channel's sound.
        sounds: [
          './assets/sounds/phase_alert.wav',
          './assets/sounds/session_complete.wav',
          './assets/sounds/task_done.wav',
          './assets/sounds/room_join.wav',
          './assets/sounds/room_leave.wav',
        ],
      },
    ],
    ['expo-font', { android: { fonts } }],
    // REQ-VC-01 (SRS 7.3.5): LiveKit's native setup; its manifest brings RECORD_AUDIO / CAMERA.
    '@livekit/react-native-expo-plugin',
  ],
  // EAS project @hagnovn/nezfocus — shared by the team and CI.
  extra: { eas: { projectId: 'b3823344-a088-479a-a6d6-39e10015445f' } },
};

export default config;
