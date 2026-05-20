/** Parse "remind me to X in N minutes/hours" (English). */

export function parseRelativeReminder(cmd) {
  const lower = cmd.toLowerCase().trim();
  const re =
    /remind me to\s+(.+?)\s+in\s+(\d+)\s*(second|seconds|minute|minutes|hour|hours)\b/i;
  const m = lower.match(re);
  if (!m) return null;
  const text = m[1].trim().replace(/\.$/, '');
  const n = parseInt(m[2], 10);
  if (!text || Number.isNaN(n) || n <= 0) return null;
  const unit = m[3].toLowerCase();
  let ms = 0;
  if (unit.startsWith('second')) ms = n * 1000;
  else if (unit.startsWith('minute')) ms = n * 60 * 1000;
  else if (unit.startsWith('hour')) ms = n * 60 * 60 * 1000;
  else return null;
  return { text, at: Date.now() + ms };
}
