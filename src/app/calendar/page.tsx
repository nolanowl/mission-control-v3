'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import type { CalendarEvent } from '@/lib/supabase'
import { Plus, Calendar as CalendarIcon, Clock, Repeat } from 'lucide-react'

const eventTypeColors = {
  cron: '#f59e0b',
  reminder: '#3b82f6', 
  task: '#10b981',
  meeting: '#ec4899'
}

const eventTypeIcons = {
  cron: '⚡',
  reminder: '🔔',
  task: '📋',
  meeting: '👥'
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())

  useEffect(() => {
    loadCalendarEvents()
  }, [])

  const loadCalendarEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setEvents(data || [])
    } catch (error) {
      console.error('Error loading calendar events:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return 'Not scheduled'
    
    const date = new Date(dateString)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()
    const isTomorrow = date.toDateString() === new Date(now.getTime() + 24 * 60 * 60 * 1000).toDateString()
    
    if (isToday) {
      return `Today ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    } else if (isTomorrow) {
      return `Tomorrow ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    } else {
      return date.toLocaleDateString([], { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  const getUpcomingEvents = () => {
    const now = new Date()
    return events
      .filter(event => event.next_run && new Date(event.next_run) > now)
      .sort((a, b) => new Date(a.next_run!).getTime() - new Date(b.next_run!).getTime())
      .slice(0, 10) // Top 10 upcoming
  }

  const getCronJobs = () => {
    return events.filter(event => event.event_type === 'cron')
  }

  const getEventStats = () => {
    const stats = {
      total: events.length,
      cron: events.filter(e => e.event_type === 'cron').length,
      reminder: events.filter(e => e.event_type === 'reminder').length,
      task: events.filter(e => e.event_type === 'task').length,
      meeting: events.filter(e => e.event_type === 'meeting').length
    }
    return stats
  }

  if (loading) {
    return (
      <DashboardLayout title="Calendar">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin text-4xl">📅</div>
        </div>
      </DashboardLayout>
    )
  }

  const upcomingEvents = getUpcomingEvents()
  const cronJobs = getCronJobs()
  const stats = getEventStats()

  return (
    <DashboardLayout title="Calendar">
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">📅</div>
          <div className="text-xs text-gray-400 mb-0.5">Total Events</div>
          <div className="text-lg font-semibold text-white">{stats.total}</div>
        </div>
        
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">⚡</div>
          <div className="text-xs text-gray-400 mb-0.5">Cron Jobs</div>
          <div className="text-lg font-semibold text-yellow-400">{stats.cron}</div>
        </div>
        
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">🔔</div>
          <div className="text-xs text-gray-400 mb-0.5">Reminders</div>
          <div className="text-lg font-semibold text-blue-400">{stats.reminder}</div>
        </div>
        
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">📋</div>
          <div className="text-xs text-gray-400 mb-0.5">Tasks</div>
          <div className="text-lg font-semibold text-green-400">{stats.task}</div>
        </div>
        
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">👥</div>
          <div className="text-xs text-gray-400 mb-0.5">Meetings</div>
          <div className="text-lg font-semibold text-pink-400">{stats.meeting}</div>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="text-sm text-gray-400">
          Scheduled events and automated jobs
        </div>
        
        <button className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Upcoming Events
          </h2>
          
          {upcomingEvents.length === 0 ? (
            <div className="bg-primary border border-border rounded-xl p-8 text-center">
              <div className="text-4xl mb-4">📅</div>
              <p className="text-gray-400">No upcoming events</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
                  <div className="flex items-start gap-3">
                    <div 
                      className="text-xl mt-0.5"
                    >
                      {eventTypeIcons[event.event_type]}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-white mb-1">{event.title}</div>
                      {event.description && (
                        <div className="text-sm text-gray-400 mb-2">{event.description}</div>
                      )}
                      <div className="flex items-center gap-4 text-xs">
                        <span 
                          className="px-2 py-0.5 rounded-full"
                          style={{ 
                            backgroundColor: eventTypeColors[event.event_type] + '20',
                            color: eventTypeColors[event.event_type]
                          }}
                        >
                          {event.event_type}
                        </span>
                        <span className="text-gray-500">
                          {formatDateTime(event.next_run)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cron Jobs */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Repeat className="w-5 h-5" />
            Active Cron Jobs
          </h2>
          
          {cronJobs.length === 0 ? (
            <div className="bg-primary border border-border rounded-xl p-8 text-center">
              <div className="text-4xl mb-4">⚡</div>
              <p className="text-gray-400">No cron jobs configured</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cronJobs.map((job) => (
                <div key={job.id} className="bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="text-xl mt-0.5">⚡</div>
                    <div className="flex-1">
                      <div className="font-medium text-white mb-1">{job.title}</div>
                      {job.description && (
                        <div className="text-sm text-gray-400 mb-2">{job.description}</div>
                      )}
                      <div className="flex flex-col gap-1 text-xs">
                        {job.schedule_expression && (
                          <div className="text-gray-500">
                            Schedule: <code className="bg-gray-800 px-1 rounded">{job.schedule_expression}</code>
                          </div>
                        )}
                        {job.cron_id && (
                          <div className="text-gray-500">
                            ID: <code className="bg-gray-800 px-1 rounded">{job.cron_id}</code>
                          </div>
                        )}
                        <div className="text-gray-500">
                          Next: {formatDateTime(job.next_run)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}