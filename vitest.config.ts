import { defineConfig } from 'vitest/config'
export default defineConfig({ test: { environment: 'node', include: ['src/features/pdm/**/*.test.ts', 'src/integrations/file-ui/**/*.test.ts', 'src/integrations/ops-admin/**/*.test.ts'] } })
