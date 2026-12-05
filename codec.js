export function decodeShare(payload, now = Math.floor(Date.now() / 1000)) {
  if (typeof payload !== 'string' || payload.length > 12000 || !/^[A-Za-z0-9_-]+$/.test(payload)) throw Error('invalid');
  const base64 = payload.replaceAll('-', '+').replaceAll('_', '/');
  const bytes = Uint8Array.from(atob(base64 + '='.repeat((4 - base64.length % 4) % 4)), c => c.charCodeAt(0));
  const value = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
  const {version, createdAt, expiresAt, timeZone, slots} = value;
  if (version !== 1 || !Number.isSafeInteger(createdAt) || !Number.isSafeInteger(expiresAt) ||
      createdAt < now - 604800 || createdAt > now + 300 || expiresAt <= now || expiresAt <= createdAt || expiresAt - createdAt > 604800 ||
      typeof timeZone !== 'string' || !Array.isArray(slots) || slots.length > 182) throw Error('invalid');
  new Intl.DateTimeFormat('en', {timeZone});
  let lastEnd = -Infinity;
  for (const slot of slots) {
    if (!Number.isSafeInteger(slot.start) || !Number.isSafeInteger(slot.end) || slot.end <= slot.start ||
        slot.start < createdAt - 86400 || slot.end > expiresAt + 86400 || slot.start < lastEnd) throw Error('invalid');
    lastEnd = slot.end;
  }
  // Deliberately discard every field except this privacy-only contract.
  return {version, createdAt, expiresAt, timeZone, slots: slots.map(({start, end}) => ({start, end}))};
}
