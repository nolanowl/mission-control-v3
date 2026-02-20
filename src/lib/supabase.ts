import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hkrrfwuiwaegwoobcbga.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrcnJmd3Vpd2FlZ3dvb2JjYmdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzMTk3NzYsImV4cCI6MjA4NTg5NTc3Nn0.siA20t-nJKzSetRoHKbKiH97ohGL82jPUvxPUTuoFgs'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Task {
  id: string
  title: string
  description: string
  status: 'backlog' | 'in_progress' | 'review' | 'done'
  assignee: string
  labels: { text: string; color: string }[]
  priority: 'low' | 'medium' | 'high'
  created_at: string
  updated_at: string
}

export interface ContentPipelineItem {
  id: string
  title: string
  content_type: 'blog' | 'tweet' | 'newsletter' | 'video'
  stage: 'idea' | 'script' | 'thumbnail' | 'review' | 'scheduled' | 'published'
  body: string
  media_url?: string
  scheduled_for?: string
  published_at?: string
  created_at: string
  updated_at: string
}

export interface CalendarEvent {
  id: string
  title: string
  event_type: 'cron' | 'reminder' | 'task' | 'meeting'
  cron_id?: string
  schedule_expression?: string
  next_run?: string
  description: string
  created_at: string
}

export interface TeamMember {
  id: string
  name: string
  role: string
  avatar_emoji: string
  status: 'active' | 'idle' | 'offline'
  current_task?: string
  last_active: string
  created_at: string
}

export interface ActivityLogEntry {
  id: string
  actor: string
  action: string
  details: string
  created_at: string
}