import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { Task } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assignee = searchParams.get('assignee')
    const status = searchParams.get('status')

    let query = supabase.from('tasks').select('*')

    if (assignee && assignee !== 'all') {
      query = query.eq('assignee', assignee)
    }

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching tasks:', error)
      return NextResponse.json(
        { error: 'Failed to fetch tasks' },
        { status: 500 }
      )
    }

    return NextResponse.json({ tasks: data })
  } catch (error) {
    console.error('Error in tasks API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, status, assignee, labels, priority } = body

    if (!title || !assignee) {
      return NextResponse.json(
        { error: 'Title and assignee are required' },
        { status: 400 }
      )
    }

    const newTask: Omit<Task, 'id' | 'created_at' | 'updated_at'> = {
      title,
      description: description || '',
      status: status || 'backlog',
      assignee,
      labels: labels || [],
      priority: priority || 'medium'
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert(newTask)
      .select()
      .single()

    if (error) {
      console.error('Error creating task:', error)
      return NextResponse.json(
        { error: 'Failed to create task' },
        { status: 500 }
      )
    }

    // Log activity
    await supabase
      .from('activity_log')
      .insert({
        actor: 'nolan',
        action: 'task_created',
        details: `Created new task: ${title}`
      })

    return NextResponse.json({ task: data }, { status: 201 })
  } catch (error) {
    console.error('Error in tasks POST API:', error)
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
        { error: 'Task ID is required' },
        { status: 400 }
      )
    }

    const updateData = {
      ...updates,
      updated_at: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating task:', error)
      return NextResponse.json(
        { error: 'Failed to update task' },
        { status: 500 }
      )
    }

    // Log activity
    await supabase
      .from('activity_log')
      .insert({
        actor: 'nolan',
        action: 'task_updated',
        details: `Updated task: ${data.title}`
      })

    return NextResponse.json({ task: data })
  } catch (error) {
    console.error('Error in tasks PUT API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      )
    }

    // Get task title before deleting for logging
    const { data: task } = await supabase
      .from('tasks')
      .select('title')
      .eq('id', id)
      .single()

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting task:', error)
      return NextResponse.json(
        { error: 'Failed to delete task' },
        { status: 500 }
      )
    }

    // Log activity
    if (task) {
      await supabase
        .from('activity_log')
        .insert({
          actor: 'nolan',
          action: 'task_deleted',
          details: `Deleted task: ${task.title}`
        })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in tasks DELETE API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}