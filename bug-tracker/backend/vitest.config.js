import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        environment: 'node',
        env: { SECRET_KEY: 'test-secret-key' },
        hookTimeout: 120000, // first run downloads an in-memory mongod
        testTimeout: 30000,
    },
})