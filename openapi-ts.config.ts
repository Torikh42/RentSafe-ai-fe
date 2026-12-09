import { defineConfig } from '@hey-api/openapi-ts';

// openapi.json is the committed backend contract; refresh it with `bun run api:sync`.
export default defineConfig({
  input: './openapi.json',
  output: {
    path: 'src/lib/api',
    clean: true,
  },
  plugins: [
    // api-config.ts sets the same default at runtime; this types every call to match it.
    { name: '@hey-api/client-next', throwOnError: true },
    '@hey-api/typescript',
    'zod',
    {
      name: '@hey-api/sdk',
      validator: { response: 'zod' },
    },
  ],
});
