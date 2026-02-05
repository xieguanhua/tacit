// https://nuxt.com/docs/api/configuration/nuxt-config
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  experimental: {
    appManifest: false, // 关闭可避免开发时请求 /_nuxt/builds/meta/dev.json 404
  },
  // @nuxt/icon 须在 @nuxt/ui 之前，以便 UI 组件能正确解析 i-lucide-* 图标
  modules: ['@nuxt/icon', '@nuxt/ui', '@pinia/nuxt', '@nuxtjs/i18n'],

  // Nuxt UI  CSS（srcDir 默认为 app/）
  css: ['~/assets/css/main.css'],

  // Workaround: Missing "#nuxt-i18n/logger" specifier in @nuxtjs/i18n package (vite:import-analysis)
  alias: {
    '#nuxt-i18n/logger': path.resolve(rootDir, 'nuxt-i18n-logger.mjs'),
  },
  vite: {
    resolve: {
      alias: {
        '#nuxt-i18n/logger': path.resolve(rootDir, 'nuxt-i18n-logger.mjs'),
      },
    },
  },
  ui: {
    fonts: false,
  },
  i18n: {
    defaultLocale: 'zh',
    locales: [
      { code: 'zh', name: '中文', file: 'zh.json' },
      { code: 'en', name: 'English', file: 'en.json' },
    ],
    lazy: false, // 关闭懒加载，将翻译打包进 bundle，避免运行时加载失败
    langDir: 'locales', // 相对 srcDir (app/) 目录
    strategy: 'no_prefix',
    restructureDir: false,
  },
  // 图标：服务端渲染 + 客户端扫描打包，确保 SSR 与客户端都能显示
  icon: {
    collections: ['lucide'],
    provider: 'server',
    clientBundle: {
      scan: true, // 扫描代码中的 i-lucide-* / lucide:* 并打包到客户端
      sizeLimitKb: 512,
    },
  },
  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    weixinAppId: process.env.NUXT_PUBLIC_WEIXIN_APP_ID || '',
    weixinAppSecret: process.env.WEIXIN_APP_SECRET || '',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    public: {
      weixinAppId: process.env.NUXT_PUBLIC_WEIXIN_APP_ID || '',
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || '',
    },
  },
  nitro: {
    preset: 'node-server',
  },
})
