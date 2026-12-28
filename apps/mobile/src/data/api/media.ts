import { apiBaseUrl } from './index';

// Media paths from the API (avatars, server icons) are relative to /api/v1; a fake keeps a
// local file:// URI, which is used as it is. A bundled image in a release build is a bare
// Android resource name ("assets_welcome_binh"), which Image loads by itself.
export const mediaUri = (path: string | null | undefined) =>
  !path ? null : path.startsWith('/') ? `${apiBaseUrl}${path}` : path;
