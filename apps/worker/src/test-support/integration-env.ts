// Validate the explicitly supplied test target before importing any database client.
const host = new URL(process.env['DATABASE_URL'] ?? '').hostname;
if (!['127.0.0.1', 'localhost', '[::1]'].includes(host))
  throw new Error('Worker integration tests require an explicit local DATABASE_URL');
process.env['SUPABASE_URL'] ??= 'http://127.0.0.1:54321';
process.env['SUPABASE_SERVICE_ROLE_KEY'] ??= 'local-integration-placeholder';
