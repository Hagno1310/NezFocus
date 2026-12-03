/// <reference types="vite/client" />

interface ImportMetaEnv {
  // WORKFLOW 4: comma-separated areas served by fakes, e.g. "admin-auth".
  readonly VITE_FAKE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
