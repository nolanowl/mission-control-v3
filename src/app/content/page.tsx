'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import type { ContentPipelineItem } from '@/lib/supabase'
import { Plus, FileText, Video, Twitter, Mail } from 'lucide-react'

const stageColumns = {
  idea: { name: 'Ideas', color: '#6b7280' },
  script: { name: 'Script', color: '#f59e0b' },
  thumbnail: { name: 'Thumbnail', color: '#ec4899' },
  review: { name: 'Review', color: '#ef4444' },
  scheduled: { name: 'Scheduled', color: '#3b82f6' },
  published: { name: 'Published', color: '#10b981' }
}

const contentTypeIcons = {
  blog: FileText,
  tweet: Twitter,
  newsletter: Mail,
  video: Video
}

const contentTypeColors = {
  blog: '#10b981',
  tweet: '#1DA1F2',
  newsletter: '#f59e0b',
  video: '#ef4444'
}

export default function ContentPage() {
  const [items, setItems] = useState<ContentPipelineItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadContentItems()
  }, [])

  const loadContentItems = async () => {
    try {
      const { data, error } = await supabase
        .from('content_pipeline')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setItems(data || [])
    } catch (error) {
      console.error('Error loading content items:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateItemStage = async (itemId: string, newStage: ContentPipelineItem['stage']) => {
    try {
      const { error } = await supabase
        .from('content_pipeline')
        .update({ stage: newStage, updated_at: new Date().toISOString() })
        .eq('id', itemId)

      if (error) throw error

      // Update local state
      setItems(prev => prev.map(item => 
        item.id === itemId ? { ...item, stage: newStage } : item
      ))

      // Log activity
      await supabase
        .from('activity_log')
        .insert({
          actor: 'nolan',
          action: 'content_updated',
          details: `Content item moved to ${stageColumns[newStage].name}`,
        })
    } catch (error) {
      console.error('Error updating content item:', error)
    }
  }

  const getItemsByStage = (stage: ContentPipelineItem['stage']) => {
    return items.filter(item => item.stage === stage)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return (
      <DashboardLayout title="Content Pipeline">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin text-4xl">📝</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Content Pipeline">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="text-sm text-gray-400">
          Track content from idea to publication
        </div>
        
        <button className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          New Content
        </button>
      </div>

      {/* Content Pipeline Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
        {Object.entries(stageColumns).map(([stage, column]) => {
          const stageItems = getItemsByStage(stage as ContentPipelineItem['stage'])
          
          return (
            <div key={stage} className="flex flex-col">
              {/* Column Header */}
              <div className="flex items-center gap-2 mb-3">
                <span 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: column.color }}
                ></span>
                <span className="text-sm font-semibold text-gray-200">{column.name}</span>
                <span className="text-xs text-gray-500 bg-primary px-2 py-0.5 rounded-full">
                  {stageItems.length}
                </span>
              </div>

              {/* Content Items */}
              <div className="kanban-col space-y-2.5 flex-1">
                {stageItems.map((item) => {
                  const IconComponent = contentTypeIcons[item.content_type]
                  
                  return (
                    <div
                      key={item.id}
                      className="bg-primary border border-border rounded-xl p-3.5 hover:border-amber-500/30 transition-all hover:shadow-lg hover:shadow-amber-500/5 cursor-pointer group"
                    >
                      {/* Header with icon and type */}
                      <div className="flex items-center gap-2 mb-2">
                        <IconComponent 
                          className="w-4 h-4" 
                          style={{ color: contentTypeColors[item.content_type] }}
                        />
                        <span 
                          className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{ 
                            backgroundColor: contentTypeColors[item.content_type] + "20",
                            color: contentTypeColors[item.content_type]
                          }}
                        >
                          {item.content_type}
                        </span>
                      </div>

                      {/* Title */}
                      <div className="text-sm font-medium text-white group-hover:text-amber-300 transition-colors mb-2">
                        {item.title}
                      </div>

                      {/* Body preview */}
                      {item.body && (
                        <div className="text-xs text-gray-500 mb-3 line-clamp-3">
                          {item.body.substring(0, 120)}
                          {item.body.length > 120 && '...'}
                        </div>
                      )}

                      {/* Media */}
                      {item.media_url && (
                        <div className="text-xs text-blue-400 mb-2">
                          📎 Media attached
                        </div>
                      )}

                      {/* Dates */}
                      <div className="text-xs text-gray-500 mb-3">
                        {item.scheduled_for && (
                          <div>📅 Scheduled: {formatDate(item.scheduled_for)}</div>
                        )}
                        {item.published_at && (
                          <div>🚀 Published: {formatDate(item.published_at)}</div>
                        )}
                      </div>

                      {/* Stage Change Buttons */}
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {Object.entries(stageColumns)
                          .filter(([s]) => s !== stage)
                          .slice(0, 3) // Show only first 3 to fit
                          .map(([s, col]) => (
                            <button
                              key={s}
                              onClick={() => updateItemStage(item.id, s as ContentPipelineItem['stage'])}
                              className="text-xs px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300"
                              style={{ borderLeft: `2px solid ${col.color}` }}
                            >
                              {col.name}
                            </button>
                          ))
                        }
                      </div>
                    </div>
                  )
                })}

                {/* Empty State */}
                {stageItems.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-2xl mb-2">📝</div>
                    <p className="text-sm">No content</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </DashboardLayout>
  )
}