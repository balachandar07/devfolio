"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { isUploadPath, resolveAssetUrl } from "@/lib/assets";
import { getApiUrl } from "@/lib/api-url";
import { readAccessToken, subscribeAccessToken } from "@/lib/api-client";

type PortfolioImageProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function PortfolioImage({ src, alt, width, height, className, sizes, priority }: PortfolioImageProps) {
  const apiUrl = getApiUrl();
  const token = useSyncExternalStore(subscribeAccessToken, readAccessToken, () => null);
  const upload = isUploadPath(src);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!upload || !apiUrl || !token) {
      return;
    }
    const controller = new AbortController();
    let objectUrl = "";
    fetch(resolveAssetUrl(src, apiUrl), {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => {
        if (!blob) {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [apiUrl, src, token, upload]);

  if (upload && token) {
    if (!blobUrl) {
      return <span className={className} role="img" aria-label={alt} aria-busy="true" />;
    }
    return (
      // Draft files need the bearer token. next/image cannot send it, and a blob URL is not a remote pattern.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={blobUrl} alt={alt} className={className} />
    );
  }

  if (upload) {
    return (
      // The API redirects published files to a short-lived private R2 URL. The optimizer would need that host too.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={resolveAssetUrl(src, apiUrl)} alt={alt} className={className} />
    );
  }

  return (
    <Image src={src} alt={alt} width={width} height={height} className={className} sizes={sizes} priority={priority} />
  );
}
