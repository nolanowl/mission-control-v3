'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Search, FileText, Brain, Calendar, Folder } from 'lucide-react'

interface MemoryFile {
  name: string
  path: string
  size: string
  modified: string
  type: 'memory' | 'daily'
}

export default function MemoryPage() {
  const [files, setFiles] = useState<MemoryFile[]>([])
  const [selectedFile, setSelectedFile] = useState<MemoryFile | null>(null)
  const [fileContent, setFileContent] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [contentLoading, setContentLoading] = useState(false)

  useEffect(() => {
    loadMemoryFiles()
  }, [])

  const loadMemoryFiles = async () => {
    try {
      const response = await fetch('/api/memory/files')
      if (response.ok) {
        const data = await response.json()
        setFiles(data.files || [])
      }
    } catch (error) {
      console.error('Error loading memory files:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadFileContent = async (file: MemoryFile) => {
    setContentLoading(true)
    try {
      const response = await fetch(`/api/memory/content?file=${encodeURIComponent(file.name)}`)
      if (response.ok) {
        const data = await response.json()
        setFileContent(data.content || '')
        setSelectedFile(file)
      }
    } catch (error) {
      console.error('Error loading file content:', error)
      setFileContent('Error loading file content')
    } finally {
      setContentLoading(false)
    }
  }

  const searchFiles = async () => {
    if (!searchQuery.trim()) {
      loadMemoryFiles()
      return
    }

    try {
      const response = await fetch(`/api/memory/search?q=${encodeURIComponent(searchQuery)}`)
      if (response.ok) {
        const data = await response.json()
        setFiles(data.results || [])
      }
    } catch (error) {
      console.error('Error searching files:', error)
    }
  }

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    searchQuery === ''
  )

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getFileIcon = (file: MemoryFile) => {
    if (file.name === 'MEMORY.md') return <Brain className="w-4 h-4" />
    if (file.type === 'daily') return <Calendar className="w-4 h-4" />
    return <FileText className="w-4 h-4" />
  }

  const getFileColor = (file: MemoryFile) => {
    if (file.name === 'MEMORY.md') return 'text-amber-400'
    if (file.type === 'daily') return 'text-blue-400'
    return 'text-gray-400'
  }

  if (loading) {
    return (
      <DashboardLayout title="Memory">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin text-4xl">🧠</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Memory">
      {/* Search */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search memory files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchFiles()}
            className="w-full bg-primary border border-border rounded-lg pl-10 pr-3 py-2 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
        <button
          onClick={searchFiles}
          className="bg-amber-500 hover:bg-amber-600 text-black font-medium px-4 py-2 rounded-lg transition-colors"
        >
          Search
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* File List */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Folder className="w-5 h-5" />
            Memory Files ({filteredFiles.length})
          </h2>

          {filteredFiles.length === 0 ? (
            <div className="bg-primary border border-border rounded-xl p-8 text-center">
              <div className="text-4xl mb-4">🗂️</div>
              <p className="text-gray-400">No memory files found</p>
              {searchQuery && (
                <p className="text-sm text-gray-500 mt-2">
                  No results for "{searchQuery}"
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredFiles.map((file) => (
                <div
                  key={file.path}
                  onClick={() => loadFileContent(file)}
                  className={`bg-primary border rounded-xl p-3 cursor-pointer transition-all hover:border-amber-500/30 ${
                    selectedFile?.path === file.path ? 'border-amber-500/50 bg-amber-500/5' : 'border-border'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 ${getFileColor(file)}`}>
                      {getFileIcon(file)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-white text-sm truncate">{file.name}</div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        <span>{file.size}</span>
                        <span>•</span>
                        <span>{formatDate(file.modified)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content Viewer */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {selectedFile ? selectedFile.name : 'Select a file to view'}
          </h2>

          {!selectedFile ? (
            <div className="bg-primary border border-border rounded-xl p-12 text-center">
              <div className="text-4xl mb-4">📄</div>
              <p className="text-gray-400">Select a file from the left to view its contents</p>
            </div>
          ) : contentLoading ? (
            <div className="bg-primary border border-border rounded-xl p-12 text-center">
              <div className="animate-spin text-4xl mb-4">🧠</div>
              <p className="text-gray-400">Loading content...</p>
            </div>
          ) : (
            <div className="bg-primary border border-border rounded-xl p-6">
              {/* File Info */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border">
                <div className={`${getFileColor(selectedFile)}`}>
                  {getFileIcon(selectedFile)}
                </div>
                <div>
                  <h3 className="font-medium text-white">{selectedFile.name}</h3>
                  <div className="text-xs text-gray-500">
                    {selectedFile.size} • Modified {formatDate(selectedFile.modified)}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="prose prose-invert prose-amber max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-300 font-mono leading-relaxed">
                  {fileContent}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}