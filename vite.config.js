import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"

// Politique de sécurité du contenu injectée uniquement dans le build de production
// (le serveur de développement a besoin de scripts en ligne pour le rechargement à chaud).
function csp(supabaseUrl) {
  const supa = supabaseUrl ? new URL(supabaseUrl).origin : "https://*.supabase.co"
  const ws = supa.replace(/^https/, "wss")
  const politique = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${supa} https://*.tile.openstreetmap.org`,
    "font-src 'self' data:",
    `connect-src 'self' ${supa} ${ws}`,
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ")
  return {
    name: "fnsfths-csp",
    apply: "build",
    transformIndexHtml: (html) =>
      html.replace("<head>", `<head>\n    <meta http-equiv="Content-Security-Policy" content="${politique}" />`),
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_")
  return {
    plugins: [react(), csp(env.VITE_SUPABASE_URL)],
    build: { sourcemap: false, chunkSizeWarningLimit: 1200 },
  }
})
