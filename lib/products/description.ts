const imageKeyPattern = /^products\/images\/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif|avif)$/;
const richTextPattern = /<\/?(?:p|h[1-6]|ul|ol|li|strong|b|em|i|s|strike|u|mark|a|img|br|div|span|blockquote|pre|code)\b[^>]*>/i;

export function descriptionImageKey(source: string | null | undefined) {
  if (!source) return null;
  if (imageKeyPattern.test(source)) return source;
  if (!source.startsWith("/api/admin/uploads/file?")) return null;
  const key = new URLSearchParams(source.slice(source.indexOf("?") + 1)).get("key");
  return key && imageKeyPattern.test(key) ? key : null;
}

export function descriptionImageUrl(key: string) {
  return `/api/admin/uploads/file?key=${encodeURIComponent(key)}`;
}

export function descriptionContent(value: string | null) {
  if (value && richTextPattern.test(value)) return value;
  return {
    type: "doc",
    content: (value ?? "").split(/\r?\n/).map((text) => ({
      type: "paragraph",
      ...(text ? { content: [{ type: "text", text }] } : {}),
    })),
  };
}

export function descriptionLink(value: string) {
  const input = value.trim();
  if (!input) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
