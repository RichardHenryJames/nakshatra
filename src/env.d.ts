/// <reference types="vite/client" />

declare const __APP_VERSION__: string;
/** Public address of the website, for links that people share. */
declare const __SITE_URL__: string;
/** True when the Android build includes Firebase for push alerts. */
declare const __PUSH__: boolean;

interface ImportMetaEnv {
  /** Base URL of the AI Ask API (see api/), e.g. "/api" for the hosted website. */
  readonly VITE_AI_ENDPOINT?: string;
  /** Base URL of the optional encrypted backup API (see api/), e.g. "/api" for the hosted website. */
  readonly VITE_SYNC_ENDPOINT?: string;
}
