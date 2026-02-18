const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://hkrrfwuiwaegwoobcbga.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrcnJmd3Vpd2FlZ3dvb2JjYmdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzMTk3NzYsImV4cCI6MjA4NTg5NTc3Nn0.siA20t-nJKzSetRoHKbKiH97ohGL82jPUTuoFgs'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
  try {
    console.log('Testing Supabase connection...')
    
    // Try a simple query - this should work with anon key
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .limit(1)
    
    if (error) {
      console.error('Error querying tasks:', error.message, error.details, error.code)
      
      // Try some test data insert to see if the table exists
      const { data: insertData, error: insertError } = await supabase
        .from('tasks')
        .insert({
          title: 'Test Task',
          description: 'Test description',
          status: 'backlog',
          assignee: 'nolan',
          labels: [],
          priority: 'medium'
        })
        .select()
      
      if (insertError) {
        console.error('Insert error:', insertError.message)
      } else {
        console.log('Successfully inserted test data:', insertData)
      }
    } else {
      console.log('Successfully queried tasks:', data)
    }
    
  } catch (error) {
    console.error('Connection failed:', error.message)
  }
}

testConnection()