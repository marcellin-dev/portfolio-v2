import type { StorageProvider } from "./storage-provider";

// Lazy singleton — only instantiates R2 when storage is first used server-side
let _storage: StorageProvider | null = null;

export function getStorage(): StorageProvider {
  if (_storage) return _storage;

  if (
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET_NAME
  ) {
    // Dynamic import avoids bundling S3 SDK client-side
    const { R2StorageProvider } = require("./r2-storage.provider");
    _storage = new R2StorageProvider();
  } else {
    throw new Error(
      "Storage provider not configured. Set R2_* environment variables."
    );
  }

  return _storage!;
}

export type { StorageProvider, UploadResult, SignedUrlOptions } from "./storage-provider";
