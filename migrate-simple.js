const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://hkrrfwuiwaegwoobcbga.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrcnJmd3Vpd2FlZ3dvb2JjYmdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzMTk3NzYsImV4cCI6MjA4NTg5NTc3Nn0.siA20t-nJKzSetRoHKbKiH97ohGL82jPUTuoFgs'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
  try {
    console.log('Testing Supabase connection...')
    
    // Try to query existing tables
    const { data: tables, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
    
    if (error) {
      console.error('Error querying tables:', error)
      return
    }
    
    console.log('Connected successfully!')
    console.log('Existing tables:', tables?.map(t => t.table_name))
    
    // Check if our tables already exist
    const tableNames = tables?.map(t => t.table_name) || []
    const ourTables = ['tasks', 'content_pipeline', 'calendar_events', 'team_members', 'activity_log']
    
    for (const table of ourTables) {
      if (tableNames.includes(table)) {
        console.log(`✓ Table ${table} already exists`)
      } else {
        console.log(`✗ Table ${table} does not exist`)
      }
    }
    
  } catch (error) {
    console.error('Connection failed:', error)
  }
}

testConnection()