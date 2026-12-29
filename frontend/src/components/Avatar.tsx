"use client";

import { useState } from "react";

export const PLACEHOLDER_PHOTO = "/avatar-placeholder.svg";

// Round profile photo. Shows the placeholder when there is no photo or it fails to load.
export default function Avatar({src, size = 40, className = ""}: {src: string | null | undefined; size?: number; className?: string}) {
  const [failed, setFailed] = useState<string | null>(null);
  const url = src && failed !== src ? src : PLACEHOLDER_PHOTO;
  return (
    // A plain <img> is used because the photo comes from the Express API or a local preview.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url} alt="" width={size} height={size} onError={() => setFailed(src ?? null)}
      className={"shrink-0 rounded-full border border-[#f3e9ec] bg-[#f3e9ec] object-cover " + className}
      style={{width: size, height: size}}
    />
  );
}
