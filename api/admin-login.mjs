import {
  getAuthConfig,
  timingSafeMatch,
  isSameOrigin,
  createSessionCookie,
  jsonResponse
} from './_auth.mjs';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ authenticated: false, error: 'Cross-origin request blocked.' }, 403);
  }

  const cfg = getAuthConfig();
  if (!cfg.configured) {
    return jsonResponse(
      {
        configured: false,
        authenticated: false,
        error: 'Admin ID and password are not set in Vercel Environment Variables yet.'
      },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ authenticated: false, error: 'Invalid JSON request.' }, 400);
  }

  const id = typeof body?.id === 'string' ? body.id.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!id || !password) {
    return jsonResponse({ authenticated: false, error: 'Please enter both Admin ID and password.' }, 400);
  }

  const idOk = timingSafeMatch(id, cfg.adminId);
  const pwOk = timingSafeMatch(password, cfg.adminPassword);

  if (!idOk || !pwOk) {
    console.warn('CMS failed login attempt');
    return jsonResponse({ authenticated: false, error: 'Invalid Admin ID or password.' }, 401);
  }

  const cookie = createSessionCookie(request, cfg.adminId, cfg.sessionSecret);
  return jsonResponse(
    {
      configured: true,
      authenticated: true,
      user: cfg.adminId,
      serverPublishReady: cfg.serverPublishReady
    },
    200,
    { 'Set-Cookie': cookie }
  );
}
