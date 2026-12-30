import { getAuthConfig, verifySession, isSameOrigin, jsonResponse } from './_auth.mjs';

function isValidContentShape(data) {
  return (
    data &&
    typeof data === 'object' &&
    data.profile &&
    typeof data.profile === 'object' &&
    Array.isArray(data.projects) &&
    Array.isArray(data.blogPosts) &&
    Array.isArray(data.travelStories)
  );
}

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request blocked.' }, 403);
  }

  const cfg = getAuthConfig();
  if (!cfg.configured) {
    return jsonResponse(
      { ok: false, error: 'Admin authentication is not configured in Vercel yet.' },
      503
    );
  }

  const session = verifySession(request, cfg);
  if (!session) {
    return jsonResponse({ ok: false, error: 'Unauthorized. Please sign in first.' }, 401);
  }

  if (!cfg.serverPublishReady) {
    return jsonResponse(
      {
        ok: false,
        serverTokenConfigured: false,
        error: 'GITHUB_TOKEN is not set in Vercel Environment Variables yet. You can either add GITHUB_TOKEN in Vercel or paste a token in the GitHub Connect tab.'
      },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const content = body?.content;
  if (!isValidContentShape(content)) {
    return jsonResponse({ ok: false, error: 'Invalid site-content.json structure.' }, 400);
  }

  const { owner, repo, branch, path, token } = cfg.github;
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
  const ghHeaders = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'dipesh-portfolio-cms'
  };

  try {
    let sha;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers: ghHeaders });
    if (getRes.ok) {
      const meta = await getRes.json();
      sha = meta.sha;
    } else if (getRes.status !== 404) {
      const errData = await getRes.json().catch(() => ({}));
      console.error('GitHub GET failed:', getRes.status, errData?.message);
      return jsonResponse(
        { ok: false, error: `GitHub read failed (HTTP ${getRes.status}): ${errData?.message || 'Check token permissions.'}` },
        502
      );
    }

    const encoded = Buffer.from(JSON.stringify(content, null, 2) + '\n', 'utf8').toString('base64');
    const message = `CMS update: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`;

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: ghHeaders,
      body: JSON.stringify({
        message,
        content: encoded,
        branch,
        ...(sha ? { sha } : {})
      })
    });

    const putData = await putRes.json().catch(() => ({}));
    if (!putRes.ok) {
      console.error('GitHub PUT failed:', putRes.status, putData?.message);
      return jsonResponse(
        { ok: false, error: `GitHub publish failed (HTTP ${putRes.status}): ${putData?.message || 'Check token permissions.'}` },
        502
      );
    }

    return jsonResponse({
      ok: true,
      serverTokenConfigured: true,
      commitSha: putData?.commit?.sha || '',
      message
    });
  } catch (err) {
    console.error('admin-publish error:', err?.message || err);
    return jsonResponse({ ok: false, error: 'Failed to reach GitHub API.' }, 502);
  }
}
