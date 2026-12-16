// Domain-separated capability: a booking UUID alone never authorizes release.
const encoder = new TextEncoder();
async function releaseKey(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
const message = (bookingId: string) => encoder.encode(`valorform:booking-release:v1:${bookingId}`);

export async function signBookingRelease(bookingId: string, secret: string): Promise<string> {
  const signature = await crypto.subtle.sign("HMAC", await releaseKey(secret), message(bookingId));
  return Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, "0")).join("");
}

export async function verifyBookingRelease(bookingId: string, token: string, secret: string): Promise<boolean> {
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  const bytes = Uint8Array.from(token.match(/../g)!, pair => parseInt(pair, 16));
  return crypto.subtle.verify("HMAC", await releaseKey(secret), bytes, message(bookingId));
}