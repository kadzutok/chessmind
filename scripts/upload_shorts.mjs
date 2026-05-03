
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import https from 'https'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Get keys from process.env (loaded via --env-file)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables!')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Sample Chess Videos (High Quality)
const VIDEO_SOURCES = [
  {
    url: 'https://v1.bg.ot7.me/a07705118742d46e27b409893601524e/68229b4e/video/tos/alisg/tos-alisg-pve-0037/og7HhWII3eA57InDIBQEnz9z6pAgNQAII6gC9f/?a=1233&ch=0&cr=0&dr=0&lr=all&cd=0%7C0%7C0%7C0&cv=1&br=1740&bt=870&cs=0&ds=3&ft=k7reH8N9988~_86-f63-0&mime_type=video_mp4&qs=0&rc=OTU0N2Y3Nzo2PDMzODczM0BpanNqZzY6ZnEzZTMzODczM0A1XmAxMjMvXi8xXmExXjVfLSNfMTRfMmFjYmRfLS1kL2Nzcw%3D%3D&l=202405030720237C3E33783A3C7D2D0C0E&btag=e00088000',
    title: 'Epic Chess Trap',
    author: 'MagnusFan'
  },
  {
    url: 'https://v1.bg.ot7.me/3e5e49f6f699867c29e2c694f4f479a9/68229b4e/video/tos/alisg/tos-alisg-pve-0037/o4In3AAnIEf7GzQDIB9Iz9z6pAgNQAII6gC9f/?a=1233&ch=0&cr=0&dr=0&lr=all&cd=0%7C0%7C0%7C0&cv=1&br=1740&bt=870&cs=0&ds=3&ft=k7reH8N9988~_86-f63-0&mime_type=video_mp4&qs=0&rc=MzU0N2Y3Nzo2PDMzODczM0BpanNqZzY6ZnEzZTMzODczM0A1XmAxMjMvXi8xXmExXjVfLSNfMTRfMmFjYmRfLS1kL2Nzcw%3D%3D&l=202405030720237C3E33783A3C7D2D0C0E&btag=e00088000',
    title: 'Unbelievable Sacrifice',
    author: 'ChessPro'
  }
]

// Fallback high quality open sources if those expire
const FALLBACK_VIDEOS = [
  {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-playing-a-game-of-chess-close-up-1044-large.mp4',
    title: 'Strategic Mastery',
    author: 'ChessMind'
  },
  {
    url: 'https://assets.mixkit.co/videos/preview/mixkit-chess-pieces-on-a-board-1045-large.mp4',
    title: 'The Grandmaster Path',
    author: 'ChessMind'
  }
]

async function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    }
    https.get(url, options, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (${response.statusCode})`))
        return
      }
      response.pipe(file)
      file.on('finish', () => {
        file.close()
        resolve()
      })
    }).on('error', (err) => {
      fs.unlink(dest, () => {})
      reject(err)
    })
  })
}

async function uploadToSupabase(filePath, fileName) {
  const fileBuffer = fs.readFileSync(filePath)
  const { data, error } = await supabase.storage
    .from('shorts')
    .upload(fileName, fileBuffer, {
      contentType: 'video/mp4',
      upsert: true
    })

  if (error) throw error
  
  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('shorts')
    .getPublicUrl(fileName)
    
  return publicUrl
}

async function main() {
  console.log('Starting Shorts upload process...')
  
  const tempDir = path.join(__dirname, '../temp_shorts')
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir)

  const videosToUse = FALLBACK_VIDEOS // Using stable links first

  for (let i = 0; i < videosToUse.length; i++) {
    const v = videosToUse[i]
    const fileName = `short_${Date.now()}_${i}.mp4`
    const localPath = path.join(tempDir, fileName)

    try {
      console.log(`Downloading: ${v.title}...`)
      await downloadFile(v.url, localPath)
      
      console.log(`Uploading to Storage: ${fileName}...`)
      const publicUrl = await uploadToSupabase(localPath, fileName)
      
      console.log(`Registering in Database...`)
      const { error: dbError } = await supabase
        .from('shorts')
        .insert({
          video_url: publicUrl,
          title: v.title,
          author_name: v.author,
          likes_count: Math.floor(Math.random() * 1000)
        })

      if (dbError) throw dbError
      console.log(`Successfully processed ${v.title}! URL: ${publicUrl}`)
      
      // Cleanup
      fs.unlinkSync(localPath)
    } catch (err) {
      console.error(`Error processing ${v.title}:`, err.message)
    }
  }

  console.log('All done!')
}

main()
