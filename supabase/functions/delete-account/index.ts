/**
 * Supabase Edge Function: delete-account
 *
 * The browser only sends the signed-in user's access token. The function
 * verifies that token, then uses the service-role key (server-side only) to
 * delete that user. Foreign-key cascades remove profiles, scans and game saves.
 *
 * Deploy: npx supabase functions deploy delete-account
 */
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return json({ error: 'UNAUTHORIZED' }, 401);
  }

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceRoleKey) {
    return json({ error: 'SERVER_NOT_CONFIGURED' }, 500);
  }

  const userClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData.user) return json({ error: 'UNAUTHORIZED' }, 401);

  // The shared tester account is public by design; nobody should be able to
  // permanently delete it from the app.
  if (authData.user.app_metadata?.role === 'demo') {
    return json({ error: 'DEMO_ACCOUNT_PROTECTED' }, 403);
  }

  const admin = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: deleteError } = await admin.auth.admin.deleteUser(authData.user.id);
  if (deleteError) {
    return json({ error: 'DELETE_FAILED', message: deleteError.message }, 500);
  }

  return json({ ok: true });
});
