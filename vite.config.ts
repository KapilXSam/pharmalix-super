import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      base: './',
      plugins: [react()],
      root: '.',
      build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
          output: {
            manualChunks: (id) => {
              // Vendor chunks
              if (id.includes('node_modules')) {
                if (id.includes('react') || id.includes('react-dom')) {
                  return 'react-vendor';
                }
                if (id.includes('framer-motion') || id.includes('lucide-react')) {
                  return 'ui-vendor';
                }
                if (id.includes('three') || id.includes('@react-three')) {
                  return 'three-vendor';
                }
                if (id.includes('@supabase')) {
                  return 'supabase-vendor';
                }
                return 'vendor';
              }
            }
          }
        },
        chunkSizeWarningLimit: 1000, // Increase limit to reduce warnings
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: mode === 'production', // Remove console.logs in production
            drop_debugger: mode === 'production'
          }
        }
      },
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      server: {
        hmr: {
          overlay: false // Disable error overlay for better UX
        }
      },
      optimizeDeps: {
        include: [
          'react',
          'react-dom',
          'framer-motion',
          '@supabase/supabase-js'
        ]
      }
    };
});
