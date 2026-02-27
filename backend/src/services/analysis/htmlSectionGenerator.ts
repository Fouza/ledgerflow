import type { TranscriptResult } from "../transcripts/types";

/**
 * Generates safe mock HTML for a section from transcript + meta.
 * No external AI; deterministic output for demo.
 */
export function generateSectionHtml(
  sectionName: string,
  _transcriptText: string,
  meta: TranscriptResult["meta"]
): string {
  const lines = _transcriptText.split("\n").filter((s) => s.trim());
  const firstLine = lines[0] ?? "";
  const excerpt =
    firstLine.length > 120 ? firstLine.slice(0, 120) + "…" : firstLine;

  const parts: string[] = [];
  parts.push(`<h3>${escapeHtml(sectionName)}</h3>`);
  parts.push(`<p>Call with ${escapeHtml(meta.contact ?? "contact")} (${escapeHtml(meta.phone ?? "")}), ${meta.direction}, ${meta.durationSec}s.</p>`);
  parts.push(`<p>${escapeHtml(excerpt)}</p>`);
  parts.push("<ul>");
  parts.push(`<li>Occurred: ${escapeHtml(meta.occurredAt)}</li>`);
  parts.push(`<li>Duration: ${meta.durationSec} seconds</li>`);
  if (meta.contact) {
    parts.push(`<li>Contact: ${escapeHtml(meta.contact)}</li>`);
  }
  parts.push("</ul>");

  return parts.join("");
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
