'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import type { TeamMember } from '@/lib/supabase'
import { Plus, Clock, Activity } from 'lucide-react'

const statusColors = {
  active: '#10b981',
  idle: '#f59e0b', 
  offline: '#6b7280'
}

const statusIcons = {
  active: '🟢',
  idle: '🟡',
  offline: '🔴'
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTeamMembers()
  }, [])

  const loadTeamMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('status', { ascending: true }) // Active first

      if (error) throw error
      setMembers(data || [])
    } catch (error) {
      console.error('Error loading team members:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateMemberStatus = async (memberId: string, newStatus: TeamMember['status']) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ 
          status: newStatus, 
          last_active: new Date().toISOString() 
        })
        .eq('id', memberId)

      if (error) throw error

      // Update local state
      setMembers(prev => prev.map(member => 
        member.id === memberId ? { 
          ...member, 
          status: newStatus,
          last_active: new Date().toISOString()
        } : member
      ))

      // Log activity
      await supabase
        .from('activity_log')
        .insert({
          actor: 'nolan',
          action: 'team_updated',
          details: `Team member status updated to ${newStatus}`,
        })
    } catch (error) {
      console.error('Error updating member status:', error)
    }
  }

  const formatLastActive = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor(diff / (1000 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return 'Just now'
  }

  const getStatusCounts = () => {
    const counts = {
      active: members.filter(m => m.status === 'active').length,
      idle: members.filter(m => m.status === 'idle').length,
      offline: members.filter(m => m.status === 'offline').length
    }
    return counts
  }

  if (loading) {
    return (
      <DashboardLayout title="Team">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin text-4xl">👥</div>
        </div>
      </DashboardLayout>
    )
  }

  const statusCounts = getStatusCounts()

  return (
    <DashboardLayout title="Team">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">👥</div>
          <div className="text-xs text-gray-400 mb-0.5">Total Members</div>
          <div className="text-lg font-semibold text-white">{members.length}</div>
        </div>
        
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">🟢</div>
          <div className="text-xs text-gray-400 mb-0.5">Active</div>
          <div className="text-lg font-semibold text-green-400">{statusCounts.active}</div>
        </div>
        
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">🟡</div>
          <div className="text-xs text-gray-400 mb-0.5">Idle</div>
          <div className="text-lg font-semibold text-yellow-400">{statusCounts.idle}</div>
        </div>
        
        <div className="bg-primary border border-border rounded-xl p-4">
          <div className="text-2xl mb-2">🔴</div>
          <div className="text-xs text-gray-400 mb-0.5">Offline</div>
          <div className="text-lg font-semibold text-gray-400">{statusCounts.offline}</div>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="text-sm text-gray-400">
          Team members and their current status
        </div>
        
        <button className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => (
          <div
            key={member.id}
            className="bg-primary border border-border rounded-xl p-6 hover:border-amber-500/30 transition-all hover:shadow-lg hover:shadow-amber-500/5"
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center text-2xl">
                {member.avatar_emoji}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-white text-lg">{member.name}</div>
                <div className="text-sm text-gray-400">{member.role}</div>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">{statusIcons[member.status]}</span>
              <span 
                className="text-sm font-medium capitalize"
                style={{ color: statusColors[member.status] }}
              >
                {member.status}
              </span>
            </div>

            {/* Current Task */}
            {member.current_task && (
              <div className="mb-3">
                <div className="text-xs text-gray-400 mb-1">Current Task</div>
                <div className="text-sm text-white">{member.current_task}</div>
              </div>
            )}

            {/* Last Active */}
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
              <Clock className="w-3 h-3" />
              <span>Last active {formatLastActive(member.last_active)}</span>
            </div>

            {/* Status Controls */}
            <div className="flex gap-2">
              {Object.entries(statusColors).map(([status, color]) => (
                <button
                  key={status}
                  onClick={() => updateMemberStatus(member.id, status as TeamMember['status'])}
                  className={`flex-1 text-xs py-1.5 rounded transition-all ${
                    member.status === status
                      ? 'bg-opacity-20 font-medium'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  }`}
                  style={{
                    backgroundColor: member.status === status ? color + '20' : undefined,
                    color: member.status === status ? color : undefined
                  }}
                >
                  {status === 'active' ? 'Active' : status === 'idle' ? 'Idle' : 'Offline'}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Empty State */}
        {members.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="text-4xl mb-4">👥</div>
            <p className="text-gray-400 mb-4">No team members yet</p>
            <button className="bg-amber-500 hover:bg-amber-600 text-black font-medium px-4 py-2 rounded-lg transition-colors">
              Add First Member
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}