import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gaId = (env.VITE_GA_MEASUREMENT_ID || '').trim()

  return {
    plugins: [
      react(),
      {
        name: 'inject-ga4-if-configured',
        transformIndexHtml(html) {
          if (!/^G-[A-Z0-9]+$/i.test(gaId)) {
            return html
          }
          const gaSnippet = `
    <script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${gaId}');
    </script>`
          return html.replace('</head>', `${gaSnippet}\n  </head>`)
        }
      }
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom'],
            'ui-vendor': ['lucide-react', 'axios']
          }
        }
      }
    },
    server: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    }
  }
})
