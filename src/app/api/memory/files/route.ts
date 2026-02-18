import { NextRequest, NextResponse } from 'next/server'
import { readdir, stat } from 'fs/promises'
import { join, extname } from 'path'

const MEMORY_DIR = '/Users/skigirl/clawd/memory'
const WORKSPACE_DIR = '/Users/skigirl/clawd'

export async function GET(request: NextRequest) {
  try {
    const files: Array<{
      name: string
      path: string
      size: string
      modified: string
      type: 'memory' | 'daily'
    }> = []

    // Check if MEMORY.md exists in workspace root
    try {
      const memoryPath = join(WORKSPACE_DIR, 'MEMORY.md')
      const memoryStat = await stat(memoryPath)
      files.push({
        name: 'MEMORY.md',
        path: memoryPath,
        size: formatSize(memoryStat.size),
        modified: memoryStat.mtime.toISOString(),
        type: 'memory'
      })
    } catch (error) {
      // MEMORY.md doesn't exist, that's fine
    }

    // Check if memory directory exists and read its contents
    try {
      const memoryFiles = await readdir(MEMORY_DIR)
      
      for (const fileName of memoryFiles) {
        if (extname(fileName) === '.md') {
          const filePath = join(MEMORY_DIR, fileName)
          const fileStat = await stat(filePath)
          
          files.push({
            name: fileName,
            path: filePath,
            size: formatSize(fileStat.size),
            modified: fileStat.mtime.toISOString(),
            type: fileName.match(/\d{4}-\d{2}-\d{2}/) ? 'daily' : 'memory'
          })
        }
      }
    } catch (error) {
      // Memory directory doesn't exist, that's fine
      console.log('Memory directory not found, will be created when needed')
    }

    // Sort files: MEMORY.md first, then by date (newest first)
    files.sort((a, b) => {
      if (a.name === 'MEMORY.md') return -1
      if (b.name === 'MEMORY.md') return 1
      return new Date(b.modified).getTime() - new Date(a.modified).getTime()
    })

    return NextResponse.json({ files })
  } catch (error) {
    console.error('Error reading memory files:', error)
    return NextResponse.json(
      { error: 'Failed to read memory files' },
      { status: 500 }
    )
  }
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}