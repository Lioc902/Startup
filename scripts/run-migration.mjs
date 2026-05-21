/**
 * Direct PostgreSQL migration runner
 * Uses pg client to connect to Supabase and run schema.sql
 *
 * Usage:
 *   node scripts/run-migration.mjs
 *
 * Make sure DATABASE_URL is set in .env or as environment variable
 * Format: postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
 */
import pg from 'pg'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const { Client } = pg
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env manually if dotenv not available
const DATABASE_URL = process.env.DATABASE_URL ||
  'postgresql://postgres:LzXzbhbjRI8Oz9pL@db.aamhvwhfcggmlurcznap.supabase.co:5432/postgres'

const client = new Client({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 15000,
})

console.log('🔌 Connecting to Supabase PostgreSQL...')
console.log(`   Host: ${DATABASE_URL.split('@')[1]?.split('/')[0] || 'unknown'}\n`)

try {
  await client.connect()
  console.log('✅ Connected!\n')

  const sql = readFileSync(join(__dirname, 'schema.sql'), 'utf-8')

  // Split into individual statements (handle multi-line)
  const statements = sql
    .replace(/--[^\n]*/g, '') // Remove line comments
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 10)

  console.log(`📋 Running ${statements.length} SQL statements...\n`)

  let success = 0
  let skipped = 0
  let errors = 0

  for (const stmt of statements) {
    const preview = stmt.replace(/\s+/g, ' ').substring(0, 70)
    try {
      await client.query(stmt)
      console.log(`  ✅ ${preview}...`)
      success++
    } catch (err) {
      if (
        err.message.includes('already exists') ||
        err.message.includes('duplicate') ||
        err.code === '42P07' || // duplicate table
        err.code === '42710'    // duplicate object
      ) {
        console.log(`  ⏭️  SKIP (exists): ${preview}...`)
        skipped++
      } else {
        console.log(`  ❌ ERROR: ${err.message.substring(0, 100)}`)
        errors++
      }
    }
  }

  console.log(`\n📊 Results: ${success} success, ${skipped} skipped, ${errors} errors`)
  console.log('🎉 Migration complete!\n')
  console.log('Next steps:')
  console.log('  1. Get your Supabase anon key from: https://supabase.com/dashboard/project/aamhvwhfcggmlurcznap/settings/api')
  console.log('  2. Update SUPABASE_KEY in your .env file')
  console.log('  3. Run: npm run dev\n')

} catch (err) {
  console.error('❌ Connection failed:', err.message)
  console.error('\nTroubleshooting:')
  console.error('  • Make sure your Supabase project is not paused')
  console.error('  • Visit: https://supabase.com/dashboard/project/aamhvwhfcggmlurcznap')
  console.error('  • Check the connection string in .env')
  process.exit(1)
} finally {
  await client.end().catch(() => {})
}
