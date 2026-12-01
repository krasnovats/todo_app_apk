import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
    server: {
	watch: {
	    usePolling: true,
		interval: 100,
	},
	host: '0.0.0.0',
	port: 5173,
  //port: 80,
  },

resolve: {
  alias: {
    "@": path.resolve(__dirname, "src"),
  },
}
})