import { fileURLToPath } from 'node:url';

// Same place from src/ (vitest) and dist/ (the script): <repo>/docs/api/openapi.json.
export const OPENAPI_FILE = fileURLToPath(
  new URL('../../../../docs/api/openapi.json', import.meta.url),
);

export const openApiJson = (doc: unknown) =>
  JSON.stringify(doc, null, 2) + '\n';
