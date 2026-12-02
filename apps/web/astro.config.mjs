import react from '@astrojs/react'
import { defineConfig } from 'astro/config'

const localLessons = {
  name: 'local-lessons',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return
      injectRoute({
        pattern: '/_dev/lessons/[id]/[part]',
        entrypoint: new URL('./src/features/lessons/local-lesson-route.ts', import.meta.url),
        prerender: false,
      })
    },
  },
}

export default defineConfig({
  // Сайт — в бакете Object Storage на своём домене (docs/object-storage.md); другой адрес — SITE_URL при сборке.
  site: process.env.SITE_URL ?? 'https://espanolcontim.ru',
  // Только статика: бакет отдаёт файлы, серверного рендеринга нет.
  output: 'static',
  // Урок — папка с index.html: /lessons/a0-01/ → lessons/a0-01/index.html.
  build: { format: 'directory' },
  trailingSlash: 'always',
  integrations: [react(), localLessons],
  vite: {
    server: {
      fs: {
        // Запреты Vite и локальные файлы подписки. Маршрут читает их на сервере.
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem,key,p12,pfx,cer,der}',
          '.npmrc',
          '.yarnrc.yml',
          '**/.git/**',
          '**/content/private/**',
        ],
      },
    },
  },
})
