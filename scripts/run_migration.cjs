const { Client } = require('pg');
const fs = require('fs');

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  await client.connect();
  console.log('Connected to database');

  const sql = fs.readFileSync('supabase/migrations/002_create_claims_and_deliveries.sql', 'utf8');
  await client.query(sql);
  console.log('Migration executed successfully');

  // Verify tables
  const res = await client.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('claims','notification_deliveries')"
  );
  console.log('Tables found:', res.rows.map(r => r.table_name));

  // Verify columns on claims
  const cols = await client.query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='claims' ORDER BY ordinal_position"
  );
  console.log('claims columns:', cols.rows.map(r => r.column_name).join(', '));

  await client.end();
}

main().catch(e => { console.error('Migration error:', e.message); process.exit(1); });
