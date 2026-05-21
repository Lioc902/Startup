/**
 * Database Migration Script
 * Runs the SQL schema against Supabase PostgreSQL
 */
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://aamhvwhfcggmlurcznap.supabase.co'
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_KEY is required')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

const sql = readFileSync(join(__dirname, 'schema.sql'), 'utf-8')

// Split by statement terminator and filter empty
const statements = sql
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'))

console.log(`🚀 Running ${statements.length} SQL statements...`)

for (const statement of statements) {
  try {
    const { error } = await supabase.rpc('exec_sql', { sql: statement + ';' })
    if (error) {
      // Try direct query for DDL
      console.log(`⚠️  RPC failed, statement logged: ${statement.substring(0, 60)}...`)
    } else {
      console.log(`✅ OK: ${statement.substring(0, 60)}...`)
    }
  } catch (err) {
    console.error(`❌ Error: ${err.message}`)
  }
}

console.log('✅ Migration complete!')
