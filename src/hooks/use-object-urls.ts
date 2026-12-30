'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ObjectUrlRegistry,
  type FilePreviewEntry,
} from '@/lib/object-url-registry';

export function useObjectUrls(files: readonly File[]): FilePreviewEntry[] {
  const registryRef = useRef<ObjectUrlRegistry | null>(null);
  const [entries, setEntries] = useState<FilePreviewEntry[]>([]);

  useEffect(() => {
    const registry = registryRef.current ?? new ObjectUrlRegistry();
    registryRef.current = registry;
    setEntries(registry.sync(files));
  }, [files]);

  useEffect(() => {
    return () => {
      registryRef.current?.revokeAll();
    };
  }, []);

  return entries;
}
