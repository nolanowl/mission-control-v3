import { NextResponse } from 'next/server'

// This would normally connect to the bookkeeping Supabase database
// For now, simulating with data structure based on Amy's actual business

interface RevenueData {
  thisMonth: number
  lastMonth: number
  thisYear: number
  lastYear: number
}

interface ConversionData {
  leadsToConsults: number
  consultsToClients: number
  clientsToRepeat: number
}

interface PipelineData {
  leads: number
  consultations: number
  activeClients: number
  completedThisMonth: number
}

export async function GET() {
  try {
    // TODO: Connect to actual Supabase bookkeeping database
    // For now, using sample data based on Amy's business patterns
    
    const revenue: RevenueData = {
      thisMonth: 2100, // Feb 2026 actual: Pactima Colombian $100 + Akkaya $150 + others
      lastMonth: 1850, // Jan 2026
      thisYear: 3950, // 2026 YTD
      lastYear: 42000, // 2025 total
    }

    const conversion: ConversionData = {
      leadsToConsults: 15, // 15% lead to consultation conversion
      consultsToClients: 65, // 65% consultation to client conversion  
      clientsToRepeat: 25, // 25% repeat client rate
    }

    const pipeline: PipelineData = {
      leads: 127, // From GHL CRM + outreach campaigns
      consultations: 3, // Scheduled consultations
      activeClients: 8, // Currently active clients
      completedThisMonth: 15, // Completed sessions in Feb
    }

    // Calculate growth rates
    const monthlyGrowth = ((revenue.thisMonth - revenue.lastMonth) / revenue.lastMonth) * 100
    const yearlyGrowth = ((revenue.thisYear - revenue.lastYear) / revenue.lastYear) * 100

    // Calculate average order value
    const avgOrderValue = pipeline.completedThisMonth > 0 
      ? Math.round(revenue.thisMonth / pipeline.completedThisMonth) 
      : 0

    // Pipeline health score (0-100)
    const pipelineHealth = Math.min(100, Math.round(
      (pipeline.leads * 0.3) + 
      (pipeline.consultations * 10) + 
      (pipeline.activeClients * 5) +
      (conversion.leadsToConsults * 2)
    ))

    return NextResponse.json({
      revenue,
      conversion,
      pipeline,
      metrics: {
        monthlyGrowth: Math.round(monthlyGrowth * 10) / 10,
        yearlyGrowth: Math.round(yearlyGrowth * 10) / 10,
        avgOrderValue,
        pipelineHealth,
        monthlyTarget: 12000, // Amy's $12K/month goal
        yearlyTarget: 144000, // $144K yearly target
      },
      targets: {
        revenueProgress: Math.round((revenue.thisMonth / 12000) * 100),
        yearlyProgress: Math.round((revenue.thisYear / 144000) * 100),
      }
    })
  } catch (error) {
    console.error('Error fetching performance data:', error)
    return NextResponse.json({ error: 'Failed to fetch performance data' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // TODO: Update performance metrics in database
    // This would typically update Supabase tables for revenue tracking
    
    return NextResponse.json({ success: true, data: body })
  } catch (error) {
    console.error('Error updating performance data:', error)
    return NextResponse.json({ error: 'Failed to update performance data' }, { status: 500 })
  }
}