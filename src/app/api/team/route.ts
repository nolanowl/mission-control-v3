import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { TeamMember } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    let query = supabase.from('team_members').select('*')

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query.order('status', { ascending: true })

    if (error) {
      console.error('Error fetching team members:', error)
      return NextResponse.json(
        { error: 'Failed to fetch team members' },
        { status: 500 }
      )
    }

    return NextResponse.json({ members: data })
  } catch (error) {
    console.error('Error in team API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, role, avatar_emoji, status, current_task } = body

    if (!name || !role || !avatar_emoji) {
      return NextResponse.json(
        { error: 'Name, role, and avatar_emoji are required' },
        { status: 400 }
      )
    }

    const newMember: Omit<TeamMember, 'id' | 'created_at'> = {
      name,
      role,
      avatar_emoji,
      status: status || 'idle',
      current_task,
      last_active: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('team_members')
      .insert(newMember)
      .select()
      .single()

    if (error) {
      console.error('Error creating team member:', error)
      return NextResponse.json(
        { error: 'Failed to create team member' },
        { status: 500 }
      )
    }

    // Log activity
    await supabase
      .from('activity_log')
      .insert({
        actor: 'nolan',
        action: 'team_member_added',
        details: `Added team member: ${name} (${role})`
      })

    return NextResponse.json({ member: data }, { status: 201 })
  } catch (error) {
    console.error('Error in team POST API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Team member ID is required' },
        { status: 400 }
      )
    }

    const updateData = {
      ...updates,
      last_active: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('team_members')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating team member:', error)
      return NextResponse.json(
        { error: 'Failed to update team member' },
        { status: 500 }
      )
    }

    // Log activity for status changes
    if (updates.status) {
      await supabase
        .from('activity_log')
        .insert({
          actor: 'nolan',
          action: 'team_status_updated',
          details: `${data.name} status changed to ${updates.status}`
        })
    }

    return NextResponse.json({ member: data })
  } catch (error) {
    console.error('Error in team PUT API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}