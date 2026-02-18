import { supabase } from './supabase'
import type { Task, TeamMember, ActivityLogEntry } from './supabase'

// Seed data from the current Mission Control v2
export const seedTasks: Omit<Task, 'id' | 'created_at' | 'updated_at'>[] = [
  // In Progress
  { title: "Luxury Auto + Yacht Outreach", description: "50 prospects built, 18 sent, 32 queued", status: "in_progress", assignee: "nolan", labels: [{ text: "Outreach", color: "#3b82f6" }, { text: "Priority", color: "#ef4444" }], priority: "high" },
  { title: "RON Signing Service", description: "Building trusted notary network, subcontractor model", status: "in_progress", assignee: "nolan", labels: [{ text: "Business", color: "#10b981" }, { text: "Priority", color: "#ef4444" }], priority: "high" },
  { title: "Parents March Transition", description: "$1k/mo new expense, logistics planning", status: "in_progress", assignee: "amy", labels: [{ text: "Family", color: "#ec4899" }], priority: "medium" },
  { title: "Chinese Realtor Drip", description: "Drip campaign testing", status: "in_progress", assignee: "nolan", labels: [{ text: "Campaign", color: "#10b981" }], priority: "medium" },
  { title: "Second Brain Dashboard", description: "Searchable memory viewer on Vercel", status: "in_progress", assignee: "builder-bot", labels: [{ text: "Dev", color: "#f59e0b" }, { text: "Priority", color: "#ef4444" }], priority: "high" },
  { title: "Content Factory Pipeline", description: "Multi-agent content system for Amy's business", status: "in_progress", assignee: "wordsmith", labels: [{ text: "AI", color: "#8b5cf6" }], priority: "medium" },
  { title: "Katie Tremulis Course", description: "RON business insights extraction", status: "in_progress", assignee: "scout", labels: [{ text: "Learning", color: "#14b8a6" }], priority: "low" },

  // On Hold (backlog)
  { title: "X/Twitter Content Marketing", description: "@NolantheOwl — content strategy paused", status: "backlog", assignee: "wordsmith", labels: [{ text: "Social", color: "#ec4899" }], priority: "low" },
  { title: "Twilio Home Butler", description: "Home automation via Twilio", status: "backlog", assignee: "builder-bot", labels: [{ text: "Integration", color: "#14b8a6" }], priority: "low" },
  { title: "OpenClaw Setup Service", description: "Setup service / course for others", status: "backlog", assignee: "nolan", labels: [{ text: "Product", color: "#6366f1" }], priority: "medium" },
  { title: "RON Platform SaaS", description: "Frozen — waiting MT SOS response", status: "backlog", assignee: "builder-bot", labels: [{ text: "SaaS", color: "#6366f1" }, { text: "Blocked", color: "#ef4444" }], priority: "low" },
  { title: "WeCom Setup", description: "Feb 21 reminder", status: "backlog", assignee: "nolan", labels: [{ text: "Integration", color: "#14b8a6" }], priority: "low" },

  // Blocked (review)
  { title: "Stripe Integration", description: "Shelved", status: "review", assignee: "builder-bot", labels: [{ text: "Payments", color: "#f59e0b" }], priority: "low" },
  { title: "Apostille Typo Fix", description: "Need post ID from Amy", status: "review", assignee: "nolan", labels: [{ text: "Content", color: "#8b5cf6" }, { text: "Waiting", color: "#ef4444" }], priority: "medium" },
  { title: "GHL Website CTA", description: "Needs dashboard editor access", status: "review", assignee: "nolan", labels: [{ text: "Website", color: "#3b82f6" }], priority: "medium" },

  // Done
  { title: "Bookkeeping Cloud Sync", description: "Supabase integration live — income/expenses logging", status: "done", assignee: "builder-bot", labels: [{ text: "App", color: "#f59e0b" }, { text: "Recent", color: "#ef4444" }], priority: "high" },
  { title: "Danica Group Chat Setup", description: "Team integration + bookkeeping assistant role", status: "done", assignee: "nolan", labels: [{ text: "Integration", color: "#14b8a6" }, { text: "Recent", color: "#ef4444" }], priority: "medium" },
  { title: "Business Entity Strategy", description: "Prime Energy Inc (NV) for notary income confirmed", status: "done", assignee: "nolan", labels: [{ text: "Business", color: "#10b981" }, { text: "Recent", color: "#ef4444" }], priority: "high" },
  { title: "Luxury Market Research", description: "50 auto/yacht prospects — 27 auto, 23 marine", status: "done", assignee: "scout", labels: [{ text: "Research", color: "#8b5cf6" }, { text: "Recent", color: "#ef4444" }], priority: "medium" },
  { title: "Mission Control v2", description: "Dark theme, sidebar, kanban redesign", status: "done", assignee: "builder-bot", labels: [{ text: "Meta", color: "#ec4899" }], priority: "medium" },
  { title: "Cron Consolidation", description: "20→17 jobs optimized", status: "done", assignee: "nolan", labels: [{ text: "Ops", color: "#14b8a6" }], priority: "low" },
  { title: "Berman Video Analysis", description: "OpenClaw video analyzed — 4 key steals identified", status: "done", assignee: "scout", labels: [{ text: "OpenClaw", color: "#6366f1" }], priority: "medium" },
  { title: "Health App Workout Tracker", description: "One-tap workout logging shipped", status: "done", assignee: "builder-bot", labels: [{ text: "App", color: "#f59e0b" }], priority: "medium" },
  { title: "GHL API Integration", description: "Blog publishing pipeline", status: "done", assignee: "nolan", labels: [{ text: "API", color: "#10b981" }], priority: "high" },
  { title: "3 SEO Blog Posts", description: "Published to GHL blog", status: "done", assignee: "wordsmith", labels: [{ text: "Content", color: "#8b5cf6" }], priority: "medium" }
]

export const seedTeamMembers: Omit<TeamMember, 'id' | 'created_at'>[] = [
  { name: "Nolan", role: "Chief of Staff", avatar_emoji: "🦉", status: "active", current_task: "Mission Control v3 Build", last_active: new Date().toISOString() },
  { name: "Builder Bot", role: "Developer", avatar_emoji: "🔨", status: "idle", current_task: undefined, last_active: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
  { name: "Scout", role: "Researcher", avatar_emoji: "🔍", status: "idle", current_task: undefined, last_active: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
  { name: "Wordsmith", role: "Content Writer", avatar_emoji: "✍️", status: "idle", current_task: undefined, last_active: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { name: "Ledger", role: "Bookkeeper", avatar_emoji: "📊", status: "idle", current_task: undefined, last_active: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
]

export const seedActivityLog: Omit<ActivityLogEntry, 'id' | 'created_at'>[] = [
  { actor: "builder-bot", action: "deployed", details: "☁️ Bookkeeping cloud sync live — Supabase integration complete" },
  { actor: "nolan", action: "outreach", details: "🛝️ Luxury yacht + auto outreach launched — 18 emails sent" },
  { actor: "nolan", action: "integration", details: "👥 Danica group chat configured — bookkeeping assistant role" },
  { actor: "nolan", action: "business", details: "🏢 Business structure confirmed: Prime Energy Inc (NV) for all notary income" },
  { actor: "scout", action: "research", details: "🎯 50 luxury prospects researched — 27 auto dealers, 23 marine/yacht" },
  { actor: "nolan", action: "social", details: "🐦 First tweet posted from @NolantheOwl" },
  { actor: "builder-bot", action: "tool", details: "🔍 Grok search skill installed (xAI)" },
  { actor: "nolan", action: "social", details: "📱 X profile picture + bio updated" },
  { actor: "builder-bot", action: "milestone", details: "📊 Mission Control v2 deployed — dark theme + kanban" },
  { actor: "builder-bot", action: "app", details: "🏋️ Workout tracker shipped — one-tap logging" },
  { actor: "nolan", action: "milestone", details: "🎙️ TTS voice notes enabled — Amy said 'Very nice'" },
  { actor: "wordsmith", action: "content", details: "🖼️ All 3 GHL blog posts updated with Unsplash images" },
  { actor: "nolan", action: "ops", details: "🧹 Cron consolidation: 20→17 jobs" },
  { actor: "wordsmith", action: "content", details: "📧 3 blog posts emailed to Danica with publishing instructions" },
  { actor: "scout", action: "health", details: "🩺 BP deep dive report completed and sent to Amy" },
  { actor: "nolan", action: "milestone", details: "📝 GHL blog API integration working — posts published directly" },
]

export async function seedDatabase() {
  try {
    // Seed team members first
    const { error: teamError } = await supabase
      .from('team_members')
      .upsert(seedTeamMembers, { onConflict: 'name' })
    
    if (teamError) throw teamError

    // Seed tasks
    const { error: tasksError } = await supabase
      .from('tasks')
      .upsert(seedTasks, { onConflict: 'title' })
    
    if (tasksError) throw tasksError

    // Seed activity log with timestamps spread over recent days
    const activityWithTimestamps = seedActivityLog.map((entry, index) => ({
      ...entry,
      created_at: new Date(Date.now() - (index * 3600000)).toISOString() // Spread over hours
    }))

    const { error: activityError } = await supabase
      .from('activity_log')
      .upsert(activityWithTimestamps)
    
    if (activityError) throw activityError

    console.log('Database seeded successfully!')
    return { success: true }
  } catch (error) {
    console.error('Error seeding database:', error)
    return { success: false, error }
  }
}