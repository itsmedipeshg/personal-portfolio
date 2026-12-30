import crypto from 'node:crypto';

export const SESSION_COOKIE = 'dg_cms_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export function getAuthConfig() {
  const adminId = (process.env.ADMIN_ID || '').trim();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const explicitSecret = (process.env.ADMIN_SESSION_SECRET || '').trim();
  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  const githubOwner = (process.env.GITHUB_OWNER || 'itsmedipeshg').trim();
  const githubRepo = (process.env.GITHUB_REPO || 'personal-portfolio').trim();
  const githubBranch = (process.env.GITHUB_BRANCH || 'main').trim();
  const githubPath = (process.env.GITHUB_CONTENT_PATH || 'data/site-content.json').trim();

  const configured = Boolean(adminId && adminPassword);
  const sessionSecret = configured
    ? explicitSecret ||
      crypto
        .createHmac('sha256', 'dg-cms-derived-key-v1')
        .update(`${adminId}\0${adminPassword}`)
        .digest('hex')
    : '';

  return {
    configured,
    adminId,
    adminPassword,
    sessionSecret,
    serverPublishReady: Boolean(githubToken),
    github: {
      token: githubToken,
      owner: githubOwner,
      repo: githubRepo,
      branch: githubBranch,
      path: githubPath
    }
  };
}

export function timingSafeMatch(input, expected) {
  if (typeof input !== 'string' || typeof expected !== 'string') return false;
  const a = crypto.createHash('sha256').update(input, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Non-CORS same-origin or direct tool request
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function shouldUseSecureCookie(request) {
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) return proto === 'https';
  try {
    const u = new URL(request.url);
    return u.protocol === 'https:';
  } catch {
    return true;
  }
}

function parseCookies(headerValue) {
  const map = {};
  if (!headerValue) return map;
  for (const part of headerValue.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) map[k] = v;
  }
  return map;
}

export function createSessionCookie(request, adminId, secret) {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({ sub: adminId, iat: now, exp: now + SESSION_TTL_SECONDS }),
    'utf8'
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');

  const token = `${payload}.${sig}`;
  const secure = shouldUseSecureCookie(request) ? '; Secure' : '';
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

export function clearSessionCookie(request) {
  const secure = shouldUseSecureCookie(request) ? '; Secure' : '';
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

export function verifySession(request, cfg) {
  if (!cfg.configured || !cfg.sessionSecret) return null;
  const cookies = parseCookies(request.headers.get('cookie'));
  const raw = cookies[SESSION_COOKIE];
  if (!raw) return null;

  const dot = raw.indexOf('.');
  if (dot <= 0) return null;
  const payloadB64 = raw.slice(0, dot);
  const sigB64 = raw.slice(dot + 1);
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', cfg.sessionSecret)
    .update(payloadB64)
    .digest('base64url');

  if (!timingSafeMatch(sigB64, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.exp !== 'number' || payload.exp < now) return null;
    if (!timingSafeMatch(String(payload.sub || ''), cfg.adminId)) return null;
    return { user: payload.sub, exp: payload.exp };
  } catch {
    return null;
  }
}

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}
