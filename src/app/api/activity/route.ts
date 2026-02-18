import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const actor = searchParams.get('actor')
    const action = searchParams.get('action')

    let query = supabase.from('activity_log').select('*')

    if (actor) {
      query = query.eq('actor', actor)
    }

    if (action) {
      query = query.eq('action', action)
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching activity log:', error)
      return NextResponse.json(
        { error: 'Failed to fetch activity log' },
        { status: 500 }
      )
    }

    return NextResponse.json({ activities: data })
  } catch (error) {
    console.error('Error in activity API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { actor, action, details } = body

    if (!actor || !action || !details) {
      return NextResponse.json(
        { error: 'Actor, action, and details are required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('activity_log')
      .insert({
        actor,
        action,
        details
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating activity log entry:', error)
      return NextResponse.json(
        { error: 'Failed to create activity log entry' },
        { status: 500 }
      )
    }

    return NextResponse.json({ activity: data }, { status: 201 })
  } catch (error) {
    console.error('Error in activity POST API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}