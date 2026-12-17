import { getApiUrl } from "@/lib/api-url";

const UPLOAD_PATH = /^\/api\/v1\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|pdf)$/;

export function isUploadPath(value: string): boolean {
  const path = value.startsWith("/") ? value.split("?")[0] : "";
  return UPLOAD_PATH.test(path);
}

export function resolveAssetUrl(asset: string, apiUrl: string | null = getApiUrl()): string {
  if (!apiUrl || !isUploadPath(asset)) {
    return asset;
  }
  return `${apiUrl}${asset}`;
}
