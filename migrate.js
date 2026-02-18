const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')

const supabaseUrl = 'https://hkrrfwuiwaegwoobcbga.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrcnJmd3Vpd2FlZ3dvb2JjYmdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzMTk3NzYsImV4cCI6MjA4NTg5NTc3Nn0.siA20t-nJKzSetRoHKbKiH97ohGL82jPUvxPUTuoFgs'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function runMigration() {
  try {
    console.log('Starting database migration...')
    
    const sql = fs.readFileSync('supabase-migration.sql', 'utf-8')
    
    // Split by semicolon and run each statement
    const statements = sql.split(';').filter(s => s.trim())
    
    for (const statement of statements) {
      const trimmed = statement.trim()
      if (trimmed) {
        console.log(`Running: ${trimmed.substring(0, 50)}...`)
        const { error } = await supabase.rpc('exec_sql', { sql_statement: trimmed })
        
        if (error) {
          console.error('Error running statement:', error)
          console.log('Statement was:', trimmed)
        } else {
          console.log('✓ Success')
        }
      }
    }
    
    console.log('Migration completed!')
  } catch (error) {
    console.error('Migration failed:', error)
  }
}

runMigration()