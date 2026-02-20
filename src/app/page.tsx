'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import PerformanceMetrics from '@/components/PerformanceMetrics'
import { supabase } from '@/lib/supabase'
import { seedDatabase } from '@/lib/seedData'
import type { Task, TeamMember, ActivityLogEntry } from '@/lib/supabase'

interface StatsData {
  totalTasks: number
  activeTasks: number
  completedTasks: number
  activeMembers: number
  recentActivity: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<StatsData>({
    totalTasks: 0,
    activeTasks: 0,
    completedTasks: 0,
    activeMembers: 0,
    recentActivity: 0
  })
  const [recentActivities, setRecentActivities] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)

  const statusCards = [
    { label: "Total Tasks", value: stats.totalTasks, icon: "📋" },
    { label: "Active Tasks", value: stats.activeTasks, icon: "⚡" },
    { label: "Completed", value: stats.completedTasks, icon: "✅" },
    { label: "Team Members", value: stats.activeMembers, icon: "👥" },
    { label: "Recent Activity", value: stats.recentActivity, icon: "📡" },
    { label: "Uptime", value: "99.9%", icon: "🟢" },
  ]

  const typeColors: Record<string, string> = {
    milestone: "#f59e0b",
    tool: "#6366f1", 
    social: "#ec4899",
    research: "#8b5cf6",
    learning: "#14b8a6",
    app: "#3b82f6",
    content: "#10b981",
    ops: "#6b7280",
    health: "#ef4444",
    outreach: "#3b82f6",
    business: "#10b981",
    integration: "#14b8a6",
    deployed: "#f59e0b",
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Get task counts
      const { data: tasks } = await supabase
        .from('tasks')
        .select('status')
      
      const totalTasks = tasks?.length || 0
      const activeTasks = tasks?.filter(t => ['in_progress', 'review'].includes(t.status)).length || 0
      const completedTasks = tasks?.filter(t => t.status === 'done').length || 0

      // Get active team members  
      const { data: members } = await supabase
        .from('team_members')
        .select('status')

      const activeMembers = members?.filter(m => m.status === 'active').length || 0

      // Get recent activity (last 24h)
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      const { data: activity } = await supabase
        .from('activity_log')
        .select('*')
        .gte('created_at', twentyFourHoursAgo)
        .order('created_at', { ascending: false })
        .limit(10)

      setStats({
        totalTasks,
        activeTasks,
        completedTasks,
        activeMembers,
        recentActivity: activity?.length || 0
      })

      setRecentActivities(activity || [])
      setLoading(false)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      setLoading(false)
    }
  }

  const handleSeedData = async () => {
    setSeeding(true)
    const result = await seedDatabase()
    if (result.success) {
      await loadDashboardData()
    }
    setSeeding(false)
  }

  const formatTimeAgo = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor(diff / (1000 * 60))
    
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return 'Just now'
  }

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin text-4xl">🦉</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Dashboard">
      {/* Mission Statement */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-br from-[#1a1d27] to-[#12141c] p-6">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-amber-500/5 animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-amber-500 text-xs font-mono uppercase tracking-[0.2em]">◆ Mission Statement</span>
          </div>
          <p className="text-lg font-semibold text-white leading-relaxed mb-2">
            &ldquo;Build an autonomous organization that produces value 24/7 — so Amy can enjoy forest, lake, sunshine, and mountains.&rdquo;
          </p>
          <p className="text-sm text-amber-400/60 font-mono">
            创建一个 24/7 自主运营的公司，持续创造价值
          </p>
          <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.5)]"></span>
              All systems operational
            </span>
            <span>Revenue target: $20K/month</span>
            <span>Phase 1: Pipeline building</span>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statusCards.map((card) => (
          <div key={card.label} className="bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
            <div className="text-2xl mb-2">{card.icon}</div>
            <div className="text-xs text-gray-400 mb-0.5">{card.label}</div>
            <div className="text-sm font-semibold text-white">{card.value}</div>
          </div>
        ))}
      </div>

      {/* Performance Metrics */}
      <PerformanceMetrics />

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleSeedData}
          disabled={seeding}
          className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {seeding ? 'Seeding...' : 'Seed Data'}
        </button>
        <button className="bg-primary hover:bg-border text-white font-medium px-4 py-2 rounded-lg border border-border transition-colors">
          Add Task
        </button>
        <button className="bg-primary hover:bg-border text-white font-medium px-4 py-2 rounded-lg border border-border transition-colors">
          New Content
        </button>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
        {recentActivities.length === 0 ? (
          <div className="bg-primary border border-border rounded-xl p-8 text-center">
            <div className="text-4xl mb-4">📡</div>
            <p className="text-gray-400 mb-4">No recent activity</p>
            <p className="text-sm text-gray-500">Click "Seed Data" to populate with sample data</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex gap-4 items-start bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
                <div 
                  className="w-2 h-2 rounded-full mt-2 shrink-0" 
                  style={{ backgroundColor: typeColors[activity.action] || "#6b7280" }}
                ></div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-white">{activity.details}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {activity.actor} • {formatTimeAgo(activity.created_at)}
                  </div>
                </div>
                <span 
                  className="text-[10px] px-2 py-0.5 rounded-full shrink-0"
                  style={{ 
                    backgroundColor: (typeColors[activity.action] || "#6b7280") + "20", 
                    color: typeColors[activity.action] || "#6b7280" 
                  }}
                >
                  {activity.action}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}