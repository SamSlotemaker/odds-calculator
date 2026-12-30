import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// File change events don't reach Ubuntu (WSL) for folders on the Windows drive,
// so live reload needs polling there.
const onWindowsDriveInWsl =
  process.env.WSL_DISTRO_NAME !== undefined && process.cwd().startsWith('/mnt/')

export default defineConfig({
  // Relative paths, because GitHub Pages serves the site from /odds-calculator/.
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // The text recognition looks for its language data by name, so that file gets no hash.
        assetFileNames: ({ names }) =>
          names.some((name) => name.endsWith('.traineddata.gz'))
            ? 'assets/[name][extname]'
            : 'assets/[name]-[hash][extname]',
      },
    },
  },
  server: { watch: { usePolling: onWindowsDriveInWsl } },
})
