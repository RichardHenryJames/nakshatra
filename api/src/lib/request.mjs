/** Reads a request body as text, giving up (null) once it exceeds the limit. */
export async function readCapped(stream, limit) {
  if (!stream) return '';
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > limit) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * The caller's IP behind Static Web Apps, which appends it and then its own proxy to X-Forwarded-For.
 * Earlier entries are whatever the caller sent, and ports change with every connection.
 */
export function clientAddress(forwarded) {
  const chain = (forwarded ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const address = chain.at(-2) ?? chain.at(-1) ?? 'unknown';
  return address.replace(/^\[(.*)\](:\d+)?$/, '$1').replace(/^([^:]+):\d+$/, '$1');
}
