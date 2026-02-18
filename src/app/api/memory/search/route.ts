import { NextRequest, NextResponse } from 'next/server'
import { readdir, readFile, stat } from 'fs/promises'
import { join, extname } from 'path'

const MEMORY_DIR = '/Users/skigirl/clawd/memory'
const WORKSPACE_DIR = '/Users/skigirl/clawd'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      )
    }

    const searchTerm = query.toLowerCase()
    const results: Array<{
      name: string
      path: string
      size: string
      modified: string
      type: 'memory' | 'daily'
      matchedLines?: string[]
    }> = []

    // Search MEMORY.md first
    try {
      const memoryPath = join(WORKSPACE_DIR, 'MEMORY.md')
      const memoryStat = await stat(memoryPath)
      const memoryContent = await readFile(memoryPath, 'utf-8')
      
      if (memoryContent.toLowerCase().includes(searchTerm)) {
        // Find matching lines
        const lines = memoryContent.split('\n')
        const matchedLines = lines
          .filter(line => line.toLowerCase().includes(searchTerm))
          .slice(0, 3) // Show max 3 matching lines
          .map(line => line.trim())

        results.push({
          name: 'MEMORY.md',
          path: memoryPath,
          size: formatSize(memoryStat.size),
          modified: memoryStat.mtime.toISOString(),
          type: 'memory',
          matchedLines
        })
      }
    } catch (error) {
      // MEMORY.md doesn't exist or can't be read
    }

    // Search memory directory files
    try {
      const memoryFiles = await readdir(MEMORY_DIR)
      
      for (const fileName of memoryFiles) {
        if (extname(fileName) === '.md') {
          const filePath = join(MEMORY_DIR, fileName)
          const fileStat = await stat(filePath)
          
          try {
            const content = await readFile(filePath, 'utf-8')
            
            // Check if file name or content matches
            const nameMatches = fileName.toLowerCase().includes(searchTerm)
            const contentMatches = content.toLowerCase().includes(searchTerm)
            
            if (nameMatches || contentMatches) {
              let matchedLines: string[] = []
              
              if (contentMatches) {
                const lines = content.split('\n')
                matchedLines = lines
                  .filter(line => line.toLowerCase().includes(searchTerm))
                  .slice(0, 3) // Show max 3 matching lines
                  .map(line => line.trim())
              }
              
              results.push({
                name: fileName,
                path: filePath,
                size: formatSize(fileStat.size),
                modified: fileStat.mtime.toISOString(),
                type: fileName.match(/\d{4}-\d{2}-\d{2}/) ? 'daily' : 'memory',
                matchedLines
              })
            }
          } catch (readError) {
            // Skip files that can't be read
            console.error(`Error reading file ${fileName}:`, readError)
          }
        }
      }
    } catch (error) {
      // Memory directory doesn't exist
      console.log('Memory directory not found')
    }

    // Sort results: MEMORY.md first, then by relevance (name matches first), then by date
    results.sort((a, b) => {
      if (a.name === 'MEMORY.md') return -1
      if (b.name === 'MEMORY.md') return 1
      
      const aNameMatch = a.name.toLowerCase().includes(searchTerm)
      const bNameMatch = b.name.toLowerCase().includes(searchTerm)
      
      if (aNameMatch && !bNameMatch) return -1
      if (!aNameMatch && bNameMatch) return 1
      
      return new Date(b.modified).getTime() - new Date(a.modified).getTime()
    })

    return NextResponse.json({ 
      results, 
      query: query,
      total: results.length 
    })
  } catch (error) {
    console.error('Error searching memory files:', error)
    return NextResponse.json(
      { error: 'Search failed' },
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