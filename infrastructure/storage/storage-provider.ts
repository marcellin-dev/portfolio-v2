export interface UploadResult {
  key: string;
  url: string;
  sizeBytes: number;
}

export interface SignedUrlOptions {
  expiresInSeconds?: number;
  contentDisposition?: string;
}

export interface StorageProvider {
  upload(key: string, body: Buffer, mimeType: string): Promise<UploadResult>;
  delete(key: string): Promise<void>;
  getSignedUrl(key: string, options?: SignedUrlOptions): Promise<string>;
  exists(key: string): Promise<boolean>;
}
