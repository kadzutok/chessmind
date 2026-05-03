
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkSchema() {
  console.log('Checking shorts table schema...')
  const { data, error } = await supabase
    .from('shorts')
    .select('*')
    .limit(1)

  if (error) {
    console.error('Error fetching shorts:', error.message)
    // If table doesn't exist, we might need to create it
    if (error.message.includes('relation "shorts" does not exist')) {
      console.log('Table "shorts" does not exist. Creating it...')
      await createTable()
    }
  } else {
    console.log('Table "shorts" exists. Sample data:', data)
  }
}

async function createTable() {
  // We'll use rpc or just a direct query if possible, 
  // but usually we do this via migrations or SQL editor.
  // For now, let's try to see if we can get column info from a system table.
  const { data, error } = await supabase.rpc('exec_sql', {
    sql_query: `
      CREATE TABLE IF NOT EXISTS shorts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        video_url TEXT NOT NULL,
        title TEXT,
        author_name TEXT DEFAULT 'ChessMind',
        likes_count INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `
  })
  
  if (error) {
    console.error('Could not create table via RPC (likely no exec_sql function):', error.message)
    console.log('Please make sure the "shorts" table has columns: id, video_url, title, author_name, likes_count')
  } else {
    console.log('Table created successfully.')
  }
}

checkSchema()
