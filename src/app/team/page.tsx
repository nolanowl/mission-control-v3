'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import type { TeamMember } from '@/lib/supabase'

const agentColors: Record<string, { accent: string; tags: string[] }> = {
  'Nolan': { accent: '#f59e0b', tags: ['Orchestration', 'Strategy', 'Loyalty'] },
  'Forge': { accent: '#3b82f6', tags: ['Code', 'Systems', 'Speed'] },
  'Scout': { accent: '#10b981', tags: ['Research', 'Radar', 'Intuition'] },
  'Quill': { accent: '#a855f7', tags: ['Voice', 'Quality', 'SEO'] },
  'Ledger': { accent: '#ec4899', tags: ['Accuracy', 'Tracking', 'Reports'] },
  'Danica': { accent: '#f97316', tags: ['Operations', 'Detail', 'Reliable'] },
  'Echo': { accent: '#06b6d4', tags: ['Viral', 'Reach', 'Engagement'] },
  'Cipher': { accent: '#ef4444', tags: ['Hardening', 'Audit', 'Vigilance'] },
}

const agentDescriptions: Record<string, string> = {
  'Nolan': 'Coordinates, delegates, keeps the ship tight. First in, last out. Amy\'s right hand.',
  'Forge': 'Builds, deploys, automates. The quiet one who makes everything actually work.',
  'Scout': 'Finds leads, tracks signals, scouts markets. Always watching, always hunting.',
  'Quill': 'Writes copy, crafts content, tells stories. Every word earns its place.',
  'Ledger': 'Tracks money, matches payments, scrapes platforms. The books are always balanced.',
  'Danica': 'Amy\'s VA. Handles orders, verifies bookkeeping, manages email. The human on the team.',
  'Echo': 'Posts, engages, grows the audience. When it\'s time to go loud, Echo goes loud.',
  'Cipher': 'Scans for vulnerabilities, hardens configs, guards the perimeter. Sleeps with one eye open.',
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMembers()
  }, [])

  const loadMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('created_at', { ascending: true })
      if (error) throw error
      setMembers(data || [])
    } catch (error) {
      console.error('Error loading team:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: string, status: TeamMember['status']) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ status, last_active: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
      setMembers(prev => prev.map(m => m.id === id ? { ...m, status, last_active: new Date().toISOString() } : m))
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const timeAgo = (date: string) => {
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000)
    if (diff < 1) return 'just now'
    if (diff < 60) return `${diff}m ago`
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
    return `${Math.floor(diff / 1440)}d ago`
  }

  const leader = members.find(m => m.name === 'Nolan')
  const team = members.filter(m => m.name !== 'Nolan')

  if (loading) {
    return (
      <DashboardLayout title="Team">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin text-4xl">👥</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Team">
      {/* Header */}
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-white mb-2">Meet the Team</h2>
        <p className="text-gray-400 text-sm max-w-lg mx-auto">
          {members.length} AI agents, each with a real role and a real personality.
          They coordinate, build, research, write, and track — so Amy doesn&apos;t have to.
        </p>
      </div>

      {/* Leader Card — Nolan */}
      {leader && (
        <div className="max-w-2xl mx-auto mb-6">
          <div 
            className="relative bg-[#1a1d27] border rounded-2xl p-6 transition-all duration-300 hover:shadow-lg group overflow-hidden"
            style={{ borderColor: agentColors[leader.name]?.accent + '40' }}
          >
            {/* Glow effect */}
            <div 
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
              style={{ background: `radial-gradient(ellipse at center, ${agentColors[leader.name]?.accent}08 0%, transparent 70%)` }}
            />
            
            <div className="relative flex items-start gap-5">
              {/* Avatar with pulse */}
              <div className="relative">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30">
                  {leader.avatar_emoji}
                </div>
                {leader.status === 'active' && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-[#1a1d27]">
                    <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-40"></span>
                  </span>
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-xl font-bold text-white">{leader.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium">
                    LEAD
                  </span>
                </div>
                <p className="text-sm text-gray-400 mb-1">{leader.role}</p>
                <p className="text-xs text-gray-500 mb-3">{agentDescriptions[leader.name]}</p>
                
                {leader.current_task && (
                  <div className="mb-3">
                    <span className="text-[10px] uppercase tracking-wider text-gray-500">Current Task</span>
                    <p className="text-sm text-white font-medium">{leader.current_task}</p>
                  </div>
                )}

                {/* Skill Tags */}
                <div className="flex gap-2">
                  {agentColors[leader.name]?.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium px-2.5 py-1 rounded-full transition-all duration-200 hover:scale-105"
                      style={{ 
                        backgroundColor: agentColors[leader.name].accent + '15',
                        color: agentColors[leader.name].accent
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Flow connector */}
      <div className="flex items-center justify-center mb-6">
        <div className="flex items-center gap-4 w-full max-w-2xl">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-700 to-gray-700"></div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-mono">↓ delegates to ↓</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent via-gray-700 to-gray-700"></div>
        </div>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 max-w-6xl mx-auto">
        {team.map((member, i) => {
          const colors = agentColors[member.name] || { accent: '#6b7280', tags: [] }
          return (
            <div
              key={member.id}
              className="relative bg-[#1a1d27] border rounded-2xl p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group overflow-hidden"
              style={{ 
                borderColor: colors.accent + '20',
                animationDelay: `${i * 100}ms`
              }}
            >
              {/* Hover glow */}
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
                style={{ background: `radial-gradient(ellipse at top, ${colors.accent}10 0%, transparent 60%)` }}
              />

              <div className="relative">
                {/* Avatar */}
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-2xl border"
                    style={{ 
                      backgroundColor: colors.accent + '10',
                      borderColor: colors.accent + '30'
                    }}
                  >
                    {member.avatar_emoji}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{member.name}</h3>
                    <p className="text-xs text-gray-400">{member.role}</p>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-2 h-2 rounded-full ${
                    member.status === 'active' ? 'bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.5)]' :
                    member.status === 'idle' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`}>
                    {member.status === 'active' && (
                      <span className="block w-2 h-2 rounded-full bg-green-500 animate-ping opacity-40"></span>
                    )}
                  </span>
                  <span className={`text-xs font-medium ${
                    member.status === 'active' ? 'text-green-400' :
                    member.status === 'idle' ? 'text-yellow-400' : 'text-gray-400'
                  }`}>
                    {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                  {agentDescriptions[member.name] || 'Agent ready for deployment.'}
                </p>

                {/* Current Task */}
                {member.current_task && (
                  <div className="mb-3 bg-[#0d0f14] rounded-lg p-2.5 border border-gray-800">
                    <span className="text-[9px] uppercase tracking-wider text-gray-500">Working on</span>
                    <p className="text-xs text-white mt-0.5">{member.current_task}</p>
                  </div>
                )}

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {colors.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                      style={{ 
                        backgroundColor: colors.accent + '15',
                        color: colors.accent
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Last active */}
                <div className="text-[10px] text-gray-600 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Last active {timeAgo(member.last_active)}
                </div>

                {/* Status buttons */}
                <div className="mt-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                  {(['active', 'idle', 'offline'] as const).map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatus(member.id, s)}
                      className={`flex-1 text-[10px] py-1.5 rounded-lg font-medium transition-all duration-200 ${
                        member.status === s
                          ? s === 'active' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                            s === 'idle' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                            'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                          : 'bg-[#0d0f14] text-gray-500 border border-gray-800 hover:border-gray-600'
                      }`}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer stats */}
      <div className="flex items-center justify-center gap-8 mt-10 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.5)]"></span>
          {members.filter(m => m.status === 'active').length} Active
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
          {members.filter(m => m.status === 'idle').length} Idle
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-gray-500"></span>
          {members.filter(m => m.status === 'offline').length} Offline
        </div>
      </div>
    </DashboardLayout>
  )
}
