import { getAuthConfig, verifySession, jsonResponse } from './_auth.mjs';

export async function GET(request) {
  try {
    const cfg = getAuthConfig();
    if (!cfg.configured) {
      return jsonResponse({
        configured: false,
        authenticated: false,
        serverPublishReady: cfg.serverPublishReady
      });
    }

    const session = verifySession(request, cfg);
    return jsonResponse({
      configured: true,
      authenticated: Boolean(session),
      user: session ? session.user : null,
      serverPublishReady: cfg.serverPublishReady
    });
  } catch (err) {
    console.error('admin-session error:', err?.message || err);
    return jsonResponse({ configured: false, authenticated: false, error: 'Server error' }, 500);
  }
}
