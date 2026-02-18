# Mission Control v3

A dynamic dashboard for Amy's OpenClaw setup with real-time Supabase backend.

## Features

- **Real-time Dashboard** - Overview with live stats from Supabase
- **Task Management** - Kanban board with drag-and-drop functionality  
- **Content Pipeline** - Track content from idea to publication
- **Calendar** - View scheduled events and cron jobs
- **Memory Browser** - Browse and search memory files with markdown rendering
- **Team Management** - View and manage team member status
- **PIN Protection** - Secure access with PIN 8888

## Tech Stack

- **Frontend**: Next.js 14 with App Router, React 18, Tailwind CSS
- **Backend**: Supabase (PostgreSQL) with RLS enabled
- **Deployment**: Vercel
- **Styling**: Dark theme with amber/owl aesthetic

## Setup Instructions

### 1. Database Setup

Run the following SQL commands in your Supabase SQL Editor:

\`\`\`sql
-- Mission Control v3 Database Tables

-- Tasks table
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL CHECK (status IN ('backlog', 'in_progress', 'review', 'done')),
  assignee TEXT NOT NULL,
  labels JSONB DEFAULT '[]'::jsonb,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content Pipeline table
CREATE TABLE IF NOT EXISTS public.content_pipeline (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('blog', 'tweet', 'newsletter', 'video')),
  stage TEXT NOT NULL CHECK (stage IN ('idea', 'script', 'thumbnail', 'review', 'scheduled', 'published')),
  body TEXT,
  media_url TEXT,
  scheduled_for TIMESTAMP WITH TIME ZONE,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Calendar Events table  
CREATE TABLE IF NOT EXISTS public.calendar_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('cron', 'reminder', 'task', 'meeting')),
  cron_id TEXT,
  schedule_expression TEXT,
  next_run TIMESTAMP WITH TIME ZONE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Team Members table
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  avatar_emoji TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('active', 'idle', 'offline')),
  current_task TEXT,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activity Log table
CREATE TABLE IF NOT EXISTS public.activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS and create policies for anon access (PIN protected)
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_pipeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- Allow anon key to read/write all tables (this is a private dashboard)
CREATE POLICY "Allow anon access to tasks" ON public.tasks FOR ALL USING (true);
CREATE POLICY "Allow anon access to content_pipeline" ON public.content_pipeline FOR ALL USING (true);
CREATE POLICY "Allow anon access to calendar_events" ON public.calendar_events FOR ALL USING (true);
CREATE POLICY "Allow anon access to team_members" ON public.team_members FOR ALL USING (true);
CREATE POLICY "Allow anon access to activity_log" ON public.activity_log FOR ALL USING (true);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_pipeline_updated_at BEFORE UPDATE ON public.content_pipeline
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
\`\`\`

### 2. Development

\`\`\`bash
npm install
npm run dev
\`\`\`

### 3. Deployment

\`\`\`bash
npm run build
# Deploy to Vercel
\`\`\`

## Environment Variables

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://hkrrfwuiwaegwoobcbga.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
\`\`\`

## Usage

1. Access the dashboard at your deployment URL
2. Enter PIN: **8888** 
3. Use the "Seed Data" button on the dashboard to populate with sample data
4. Navigate between sections using the sidebar

## API Routes

The dashboard exposes API routes for external integration:

- `GET/POST/PUT/DELETE /api/tasks` - Task management
- `GET/POST /api/activity` - Activity logging  
- `GET/POST/PUT /api/team` - Team member management
- `GET /api/memory/files` - List memory files
- `GET /api/memory/content` - Read memory file content
- `GET /api/memory/search` - Search memory files

## Architecture

- **PIN Protection**: localStorage-based with PIN 8888
- **Real-time Updates**: Supabase subscriptions for live data
- **File System Integration**: Memory files read directly from `/Users/skigirl/clawd/memory/`
- **Responsive Design**: Mobile-friendly with collapsible sidebar
- **Dark Theme**: Consistent with existing Mission Control aesthetic

## Security

- Row Level Security (RLS) enabled on all tables
- PIN protection on frontend
- Anon key policies for private dashboard access
- No sensitive data exposure in API routes