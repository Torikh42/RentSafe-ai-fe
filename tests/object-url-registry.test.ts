import { describe, expect, it } from 'bun:test';
import {
  ObjectUrlRegistry,
  type ObjectUrlApi,
} from '@/lib/object-url-registry';

function createFakeUrlApi() {
  let nextId = 1;
  const created: string[] = [];
  const revoked: string[] = [];
  const api: ObjectUrlApi = {
    createObjectURL: () => {
      const url = `blob:mock/${nextId++}`;
      created.push(url);
      return url;
    },
    revokeObjectURL: (url: string) => {
      revoked.push(url);
    },
  };
  return { api, created, revoked };
}

function makeFile(name: string, size: number, lastModified: number): File {
  return new File(['x'.repeat(size)], name, {
    type: 'image/png',
    lastModified,
  });
}

describe('ObjectUrlRegistry', () => {
  it('creates one object URL per newly added file', () => {
    const { api, created, revoked } = createFakeUrlApi();
    const registry = new ObjectUrlRegistry(api);
    const a = makeFile('room-a.png', 4, 100);
    const b = makeFile('room-b.png', 6, 200);

    const entries = registry.sync([a, b]);

    expect(entries).toEqual([
      { file: a, key: 'room-a.png:4:100', url: 'blob:mock/1' },
      { file: b, key: 'room-b.png:6:200', url: 'blob:mock/2' },
    ]);
    expect(created).toEqual(['blob:mock/1', 'blob:mock/2']);
    expect(revoked).toEqual([]);
  });

  it('reuses existing object URLs on repeated sync with unchanged files', () => {
    const { api, created, revoked } = createFakeUrlApi();
    const registry = new ObjectUrlRegistry(api);
    const a = makeFile('room-a.png', 4, 100);
    const b = makeFile('room-b.png', 6, 200);

    const first = registry.sync([a, b]);
    const second = registry.sync([a, b]);

    expect(second).toEqual(first);
    expect(created).toEqual(['blob:mock/1', 'blob:mock/2']);
    expect(revoked).toEqual([]);
  });

  it('revokes only removed file URLs while preserving remaining ones', () => {
    const { api, created, revoked } = createFakeUrlApi();
    const registry = new ObjectUrlRegistry(api);
    const a = makeFile('room-a.png', 4, 100);
    const b = makeFile('room-b.png', 6, 200);
    const c = makeFile('room-c.png', 8, 300);

    registry.sync([a, b]);
    const updated = registry.sync([b, c]);

    expect(updated).toEqual([
      { file: b, key: 'room-b.png:6:200', url: 'blob:mock/2' },
      { file: c, key: 'room-c.png:8:300', url: 'blob:mock/3' },
    ]);
    expect(created).toEqual(['blob:mock/1', 'blob:mock/2', 'blob:mock/3']);
    expect(revoked).toEqual(['blob:mock/1']);
  });

  it('assigns distinct keys and URLs when the same file is added twice', () => {
    const { api, created, revoked } = createFakeUrlApi();
    const registry = new ObjectUrlRegistry(api);
    const a1 = makeFile('room-a.png', 4, 100);
    const a2 = makeFile('room-a.png', 4, 100);

    const both = registry.sync([a1, a2]);
    expect(both).toEqual([
      { file: a1, key: 'room-a.png:4:100', url: 'blob:mock/1' },
      { file: a2, key: 'room-a.png:4:100#1', url: 'blob:mock/2' },
    ]);
    expect(created).toEqual(['blob:mock/1', 'blob:mock/2']);

    const remaining = registry.sync([a1]);
    expect(remaining).toEqual([
      { file: a1, key: 'room-a.png:4:100', url: 'blob:mock/1' },
    ]);
    expect(revoked).toEqual(['blob:mock/2']);
  });

  it('revokes all tracked URLs on revokeAll and supports clean remount', () => {
    const { api, created, revoked } = createFakeUrlApi();
    const registry = new ObjectUrlRegistry(api);
    const a = makeFile('room-a.png', 4, 100);
    const b = makeFile('room-b.png', 6, 200);

    registry.sync([a, b]);
    registry.revokeAll();

    expect(revoked).toEqual(['blob:mock/1', 'blob:mock/2']);

    const remounted = registry.sync([a]);
    expect(remounted).toEqual([
      { file: a, key: 'room-a.png:4:100', url: 'blob:mock/3' },
    ]);
    expect(created).toEqual(['blob:mock/1', 'blob:mock/2', 'blob:mock/3']);
  });
});
