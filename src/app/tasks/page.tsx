'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import type { Task } from '@/lib/supabase'
import { Plus, Filter } from 'lucide-react'

const statusColumns = {
  backlog: { name: 'Backlog', color: '#f59e0b' },
  in_progress: { name: 'In Progress', color: '#3b82f6' },
  review: { name: 'Review', color: '#ef4444' },
  done: { name: 'Done', color: '#10b981' }
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAssignee, setSelectedAssignee] = useState<string>('all')
  const [assignees, setAssignees] = useState<string[]>([])

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      setTasks(data || [])
      
      // Extract unique assignees
      const uniqueAssignees = [...new Set(data?.map(t => t.assignee) || [])]
      setAssignees(uniqueAssignees)
    } catch (error) {
      console.error('Error loading tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', taskId)

      if (error) throw error

      // Update local state
      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, status: newStatus } : task
      ))

      // Log activity
      await supabase
        .from('activity_log')
        .insert({
          actor: 'nolan',
          action: 'task_updated',
          details: `Task moved to ${statusColumns[newStatus].name}`,
        })
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const filteredTasks = tasks.filter(task => 
    selectedAssignee === 'all' || task.assignee === selectedAssignee
  )

  const getTasksByStatus = (status: Task['status']) => {
    return filteredTasks.filter(task => task.status === status)
  }

  if (loading) {
    return (
      <DashboardLayout title="Tasks">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin text-4xl">📋</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Tasks">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={selectedAssignee}
            onChange={(e) => setSelectedAssignee(e.target.value)}
            className="bg-primary border border-border rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Assignees</option>
            {assignees.map(assignee => (
              <option key={assignee} value={assignee}>{assignee}</option>
            ))}
          </select>
        </div>
        
        <button className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {Object.entries(statusColumns).map(([status, column]) => {
          const columnTasks = getTasksByStatus(status as Task['status'])
          
          return (
            <div key={status} className="flex flex-col">
              {/* Column Header */}
              <div className="flex items-center gap-2 mb-3">
                <span 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: column.color }}
                ></span>
                <span className="text-sm font-semibold text-gray-200">{column.name}</span>
                <span className="text-xs text-gray-500 bg-primary px-2 py-0.5 rounded-full">
                  {columnTasks.length}
                </span>
              </div>

              {/* Tasks */}
              <div className="kanban-col space-y-2.5 flex-1">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-primary border border-border rounded-xl p-3.5 hover:border-amber-500/30 transition-all hover:shadow-lg hover:shadow-amber-500/5 cursor-pointer group"
                  >
                    {/* Labels */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {task.labels.map((label, index) => (
                        <span
                          key={index}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                          style={{ 
                            backgroundColor: label.color + "20", 
                            color: label.color 
                          }}
                        >
                          {label.text}
                        </span>
                      ))}
                    </div>

                    {/* Title */}
                    <div className="text-sm font-medium text-white group-hover:text-amber-300 transition-colors mb-1">
                      {task.title}
                    </div>

                    {/* Description */}
                    <div className="text-xs text-gray-500 mb-3">
                      {task.description}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="capitalize">{task.assignee}</span>
                      <span className={`px-2 py-0.5 rounded ${
                        task.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                        task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {task.priority}
                      </span>
                    </div>

                    {/* Status Change Buttons */}
                    <div className="mt-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {Object.entries(statusColumns)
                        .filter(([s]) => s !== status)
                        .map(([s, col]) => (
                          <button
                            key={s}
                            onClick={() => updateTaskStatus(task.id, s as Task['status'])}
                            className="text-xs px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300"
                            style={{ borderLeft: `2px solid ${col.color}` }}
                          >
                            → {col.name}
                          </button>
                        ))
                      }
                    </div>
                  </div>
                ))}

                {/* Empty State */}
                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-2xl mb-2">📝</div>
                    <p className="text-sm">No tasks</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </DashboardLayout>
  )
}