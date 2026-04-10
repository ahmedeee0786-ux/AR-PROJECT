import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: true,
    allowedHosts: true, // Allow all hostnames for tunnels
    port: 5173
  }
})
