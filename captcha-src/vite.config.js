import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    lib: { entry: 'src/main.jsx', name: 'ClawCaptchaBundle', formats: ['iife'], fileName: () => 'claw-captcha.bundle.js' },
    outDir: 'dist', cssFileName: 'claw-captcha',
  },
});
