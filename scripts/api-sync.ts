/**
 * Refreshes openapi.json from the backend and regenerates src/lib/api from it.
 *
 *   bun run api:sync                               default local API
 *   bun run api:sync --api http://localhost:8787   any running API
 *   bun run api:sync --file ../RentSafe-ai-be/openapi.json
 *
 * CI regenerates from the committed openapi.json and fails on any diff.
 */
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { z } from 'zod';

const DEFAULT_API_URL = 'http://localhost:8787';

const OpenApiDocumentSchema = z.looseObject({
  openapi: z.string(),
  paths: z.record(z.string(), z.json()),
  components: z.looseObject({ schemas: z.record(z.string(), z.json()) }),
});

async function readSpec(source: { api?: string; file?: string }) {
  if (source.file) {
    return JSON.parse(await readFile(source.file, 'utf8')) as unknown;
  }
  const url = `${source.api ?? DEFAULT_API_URL}/doc`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not read ${url} (${response.status}).`);
  }
  return response.json();
}

async function main() {
  const { values } = parseArgs({
    options: { api: { type: 'string' }, file: { type: 'string' } },
  });
  const spec = OpenApiDocumentSchema.parse(await readSpec(values));

  const schemas = Object.fromEntries(
    Object.entries(spec.components.schemas).toSorted(([a], [b]) =>
      a < b ? -1 : 1
    )
  );
  const pinned = {
    ...spec,
    servers: [{ url: DEFAULT_API_URL }],
    components: { ...spec.components, schemas },
  };
  await writeFile('openapi.json', `${JSON.stringify(pinned, null, 2)}\n`);
  console.log(
    `openapi.json refreshed from ${values.file ?? values.api ?? DEFAULT_API_URL}`
  );

  const generate = spawnSync('bun', ['run', 'openapi'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  process.exitCode = generate.status ?? 1;
}

main().catch((cause: unknown) => {
  console.error(cause);
  process.exitCode = 1;
});
