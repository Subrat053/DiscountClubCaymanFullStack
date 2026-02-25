const { createClient } = require('@supabase/supabase-js');

/**
 * Express middleware that validates the Supabase JWT sent in the
 * Authorization header (Bearer <access_token>) and attaches the
 * authenticated user to req.user.
 *
 * Usage:  router.post('/protected', requireAuth, handler)
 */
async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header' });
  }

  const token = authHeader.split(' ')[1];

  // Create a temporary client to validate the token
  const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ error: 'Unauthorized – invalid or expired token' });
  }

  req.user = data.user;
  next();
}

module.exports = { requireAuth };
