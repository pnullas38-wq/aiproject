export function parseReminderCommand(text) {
  const lower = text.toLowerCase();
  const patterns = [
    /remind me to (.+?) in (\d+)\s*(minute|minutes|min|hour|hours|hr|hrs)/i,
    /remind me to (.+?) after (\d+)\s*(minute|minutes|min|hour|hours|hr|hrs)/i,
    /set a reminder for (.+?) in (\d+)\s*(minute|minutes|min|hour|hours|hr|hrs)/i,
  ];

  for (const pattern of patterns) {
    const match = lower.match(pattern);
    if (match) {
      const task = match[1].trim();
      const amount = parseInt(match[2], 10);
      const unit = match[3].toLowerCase();
      const ms = unit.startsWith('hour') || unit.startsWith('hr')
        ? amount * 60 * 60 * 1000
        : amount * 60 * 1000;
      return { task, triggerAt: Date.now() + ms, ms };
    }
  }
  return null;
}
