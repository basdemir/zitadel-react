/// <reference types="vite/client" />
// noinspection JSUnusedGlobalSymbols

interface ImportMetaEnv {
  readonly VITE_ZITADEL_AUTHORITY: string;
  readonly VITE_ZITADEL_CLIENT_ID: string;
  readonly VITE_ZITADEL_REDIRECT_URI: string;
  readonly VITE_ZITADEL_POST_LOGOUT_REDIRECT_URI: string;
  readonly VITE_ZITADEL_PROJECT_RESOURCE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

declare module '*.webp' {
  const content: string;
  export default content;
}
