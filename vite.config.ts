import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    // The Cloudflare plugin spawns workerd, which cannot start on some
    // Windows machines. Keep it for production builds, skip it in dev so
    // `bun run dev` still serves the app.
    ...(command === 'build' && process.env.VERCEL !== '1' ? [cloudflare()] : []),
  ],
  server: { port: 5309, strictPort: false },
}))