import type { Config } from 'vike/types';
import vikeReact from 'vike-react/config';

export default {
  extends: [vikeReact],
  ssr: true,
  prerender: true,
  clientRouting: false,
  // Vike 0.4 的 HTML-only 总开关；公开 Config 类型尚未暴露，但内置 meta 已支持。
  isClientRuntimeLoaded: false,
  meta: {
    Page: {
      env: { server: true, client: false },
    },
    Layout: {
      env: { server: true, client: false },
    },
    title: {
      env: { server: true, client: false },
    },
    description: {
      env: { server: true, client: false },
    },
    lang: {
      env: { server: true, client: false },
    },
  },
} satisfies Config & { isClientRuntimeLoaded: boolean };
