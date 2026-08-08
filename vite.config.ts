import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // The chord maths and the store run in plain node; hooks and components need a page around them.
    projects: [
      {
        extends: true,
        test: { name: 'node', include: ['src/lib/**/*.test.ts', 'src/store/**/*.test.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'page',
          environment: 'jsdom',
          setupFiles: ['src/pageUnderTest.ts'],
          include: [
            'src/hooks/**/*.test.tsx',
            'src/components/**/*.test.tsx',
            // A shortcut is answered on a real page, so its own test wants a page around it too.
            'src/lib/**/*.test.tsx',
          ],
        },
      },
    ],
  },
})
