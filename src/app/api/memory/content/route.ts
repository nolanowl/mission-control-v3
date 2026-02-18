import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

const MEMORY_DIR = '/Users/skigirl/clawd/memory'
const WORKSPACE_DIR = '/Users/skigirl/clawd'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const fileName = searchParams.get('file')

    if (!fileName) {
      return NextResponse.json(
        { error: 'File parameter is required' },
        { status: 400 }
      )
    }

    // Determine file path
    let filePath: string
    if (fileName === 'MEMORY.md') {
      filePath = join(WORKSPACE_DIR, fileName)
    } else {
      filePath = join(MEMORY_DIR, fileName)
    }

    // Security check: ensure we're only reading from allowed directories
    if (!filePath.startsWith(MEMORY_DIR) && !filePath.startsWith(WORKSPACE_DIR)) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // Only allow .md files
    if (!fileName.endsWith('.md')) {
      return NextResponse.json(
        { error: 'Only markdown files are allowed' },
        { status: 400 }
      )
    }

    try {
      const content = await readFile(filePath, 'utf-8')
      return NextResponse.json({ content })
    } catch (fileError) {
      console.error('Error reading file:', fileError)
      return NextResponse.json(
        { error: 'File not found or cannot be read' },
        { status: 404 }
      )
    }
  } catch (error) {
    console.error('Error in content API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}