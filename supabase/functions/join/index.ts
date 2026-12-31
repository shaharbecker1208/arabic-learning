// Opens an account with an email and a password, without a confirmation email: the project has no mail server of its own yet.
// Public by nature, like any sign-up form. It can only create a new account, never change or read an existing one.
import { createClient } from 'npm:@supabase/supabase-js@2';
const SITE = 'https://arabic-learning-here.vercel.app', PER_HOUR = 60;
Deno.serve(async (req) => {
  const from = req.headers.get('origin') ?? '';
  const headers = { 'access-control-allow-origin': /^http:\/\/localhost:\d+$/.test(from) ? from : SITE, 'access-control-allow-headers': 'apikey, content-type', 'access-control-allow-methods': 'POST', vary: 'origin', 'content-type': 'application/json' };
  const say = (status: number, error?: string) => new Response(JSON.stringify(error ? { error } : { ok: true }), { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return say(405, 'method');
  let b: { email?: unknown; password?: unknown };
  try { b = await req.json(); } catch { return say(400, 'bad request'); }
  const email = typeof b?.email === 'string' ? b.email.trim() : '', password = typeof b?.password === 'string' ? b.password : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say(400, 'invalid email');
  if (password.length < 8 || password.length > 72) return say(400, 'weak password: at least 8');
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: n, error: e } = await db.rpc('recent_signups');
  if (e) return say(500, 'server');
  if (n >= PER_HOUR) return say(429, 'rate limit');
  const { error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return say(error.code === 'email_exists' ? 409 : error.code === 'weak_password' ? 400 : 500, error.code === 'email_exists' ? 'already registered' : error.code === 'weak_password' ? 'weak password' : 'server');
  return say(200);
});
