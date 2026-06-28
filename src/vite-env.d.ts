/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Non-secret NVIDIA NIM model id. The API key is server-side only. */
  readonly VITE_NIM_MODEL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
