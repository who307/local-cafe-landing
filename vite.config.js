import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { watch: { ignored: ['**/.lh/**'] } }, // 점검 보고서가 쌓일 때 화면이 새로고침되지 않게
});
