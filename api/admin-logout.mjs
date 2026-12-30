import { clearSessionCookie, isSameOrigin, jsonResponse } from './_auth.mjs';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request blocked.' }, 403);
  }
  return jsonResponse(
    { ok: true, authenticated: false },
    200,
    { 'Set-Cookie': clearSessionCookie(request) }
  );
}
