const HTML_TAG_REGEX = /<[^>]*>/g;

/** Strip HTML tags and truncate to maxLength. */
export function stripHtmlAndTruncate(html: string, maxLength = 120): string {
  const text = html.replace(HTML_TAG_REGEX, " ").replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "…";
}
