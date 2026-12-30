export interface ObjectUrlApi {
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
}

export interface FilePreviewEntry {
  file: File;
  key: string;
  url: string;
}

export function getFilePreviewKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export class ObjectUrlRegistry {
  private readonly urls = new Map<string, string>();

  constructor(private readonly api: ObjectUrlApi = URL) {}

  sync(files: readonly File[]): FilePreviewEntry[] {
    const activeKeys = new Set<string>();
    const seenCounts = new Map<string, number>();

    const entries: FilePreviewEntry[] = files.map((file) => {
      const baseKey = getFilePreviewKey(file);
      const occurrence = seenCounts.get(baseKey) ?? 0;
      seenCounts.set(baseKey, occurrence + 1);
      const key = occurrence === 0 ? baseKey : `${baseKey}#${occurrence}`;
      activeKeys.add(key);

      let url = this.urls.get(key);
      if (!url) {
        url = this.api.createObjectURL(file);
        this.urls.set(key, url);
      }

      return { file, key, url };
    });

    for (const [key, url] of this.urls.entries()) {
      if (!activeKeys.has(key)) {
        this.api.revokeObjectURL(url);
        this.urls.delete(key);
      }
    }

    return entries;
  }

  revokeAll(): void {
    for (const url of this.urls.values()) {
      this.api.revokeObjectURL(url);
    }
    this.urls.clear();
  }
}
