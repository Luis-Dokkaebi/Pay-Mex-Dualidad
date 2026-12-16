/// <reference types="vite/client" />
import "react";

declare global {
  interface ImportMetaEnv {
    readonly VITE_AGENT_SHEET?: string;
  }
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "venture-n4": { venture: string; style?: React.CSSProperties };
    }
  }
}
