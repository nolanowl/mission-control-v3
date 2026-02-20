'use client'

import { useState, useEffect } from 'react'

interface PerformanceData {
  revenue: {
    thisMonth: number
    lastMonth: number
    thisYear: number
    lastYear: number
  }
  conversion: {
    leadsToConsults: number
    consultsToClients: number
    clientsToRepeat: number
  }
  pipeline: {
    leads: number
    consultations: number
    activeClients: number
    completedThisMonth: number
  }
  metrics: {
    monthlyGrowth: number
    yearlyGrowth: number
    avgOrderValue: number
    pipelineHealth: number
    monthlyTarget: number
    yearlyTarget: number
  }
  targets: {
    revenueProgress: number
    yearlyProgress: number
  }
}

export default function PerformanceMetrics() {
  const [data, setData] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPerformanceData()
  }, [])

  const fetchPerformanceData = async () => {
    try {
      const response = await fetch('/api/performance')
      const performanceData = await response.json()
      setData(performanceData)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching performance data:', error)
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getGrowthColor = (growth: number) => {
    if (growth > 10) return 'text-green-400'
    if (growth > 0) return 'text-green-300'
    if (growth === 0) return 'text-gray-400'
    return 'text-red-400'
  }

  const getHealthColor = (health: number) => {
    if (health >= 80) return 'bg-green-500'
    if (health >= 60) return 'bg-yellow-500'
    if (health >= 40) return 'bg-orange-500'
    return 'bg-red-500'
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          💰 Business Performance
        </h2>
        <div className="animate-pulse">
          <div className="h-40 bg-primary border border-border rounded-xl"></div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          💰 Business Performance
        </h2>
        <div className="bg-primary border border-border rounded-xl p-6 text-center">
          <p className="text-red-400">Failed to load performance data</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2">
        💰 Business Performance
      </h2>

      {/* Revenue Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
          <div className="text-xs text-gray-400 mb-1">This Month</div>
          <div className="text-lg font-bold text-white">{formatCurrency(data.revenue.thisMonth)}</div>
          <div className={`text-xs ${getGrowthColor(data.metrics.monthlyGrowth)} flex items-center gap-1`}>
            {data.metrics.monthlyGrowth > 0 ? '↗' : data.metrics.monthlyGrowth < 0 ? '↘' : '→'} 
            {Math.abs(data.metrics.monthlyGrowth)}%
          </div>
        </div>

        <div className="bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
          <div className="text-xs text-gray-400 mb-1">This Year</div>
          <div className="text-lg font-bold text-white">{formatCurrency(data.revenue.thisYear)}</div>
          <div className={`text-xs ${getGrowthColor(data.metrics.yearlyGrowth)} flex items-center gap-1`}>
            {data.metrics.yearlyGrowth > 0 ? '↗' : data.metrics.yearlyGrowth < 0 ? '↘' : '→'} 
            {Math.abs(data.metrics.yearlyGrowth)}%
          </div>
        </div>

        <div className="bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
          <div className="text-xs text-gray-400 mb-1">Avg Order</div>
          <div className="text-lg font-bold text-white">{formatCurrency(data.metrics.avgOrderValue)}</div>
          <div className="text-xs text-gray-400">{data.pipeline.completedThisMonth} sessions</div>
        </div>

        <div className="bg-primary border border-border rounded-xl p-4 hover:border-amber-500/30 transition-colors">
          <div className="text-xs text-gray-400 mb-1">Pipeline Health</div>
          <div className="text-lg font-bold text-white">{data.metrics.pipelineHealth}/100</div>
          <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
            <div 
              className={`h-1.5 rounded-full transition-all duration-300 ${getHealthColor(data.metrics.pipelineHealth)}`}
              style={{ width: `${data.metrics.pipelineHealth}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Progress to Goals */}
      <div className="bg-primary border border-border rounded-xl p-6">
        <h3 className="text-sm font-semibold text-white mb-4">Progress to Goals</h3>
        
        {/* Monthly Target */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-gray-400">Monthly Target</span>
            <span className="text-xs text-amber-400">{formatCurrency(data.metrics.monthlyTarget)}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-amber-500 to-amber-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, data.targets.revenueProgress)}%` }}
            ></div>
          </div>
          <div className="text-right text-xs text-gray-400 mt-1">{data.targets.revenueProgress}%</div>
        </div>

        {/* Yearly Target */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-gray-400">Yearly Target</span>
            <span className="text-xs text-amber-400">{formatCurrency(data.metrics.yearlyTarget)}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, data.targets.yearlyProgress)}%` }}
            ></div>
          </div>
          <div className="text-right text-xs text-gray-400 mt-1">{data.targets.yearlyProgress}%</div>
        </div>
      </div>

      {/* Pipeline & Conversion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pipeline Status */}
        <div className="bg-primary border border-border rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            🚀 Pipeline Status
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Leads</span>
              <span className="text-sm font-medium text-white">{data.pipeline.leads}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Consultations</span>
              <span className="text-sm font-medium text-blue-400">{data.pipeline.consultations}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Active Clients</span>
              <span className="text-sm font-medium text-green-400">{data.pipeline.activeClients}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Completed (Feb)</span>
              <span className="text-sm font-medium text-amber-400">{data.pipeline.completedThisMonth}</span>
            </div>
          </div>
        </div>

        {/* Conversion Rates */}
        <div className="bg-primary border border-border rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            📈 Conversion Rates
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-gray-400">Leads → Consults</span>
                <span className="text-sm font-medium text-white">{data.conversion.leadsToConsults}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div 
                  className="bg-blue-500 h-1.5 rounded-full"
                  style={{ width: `${data.conversion.leadsToConsults}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-gray-400">Consults → Clients</span>
                <span className="text-sm font-medium text-white">{data.conversion.consultsToClients}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div 
                  className="bg-green-500 h-1.5 rounded-full"
                  style={{ width: `${data.conversion.consultsToClients}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-gray-400">Repeat Clients</span>
                <span className="text-sm font-medium text-white">{data.conversion.clientsToRepeat}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div 
                  className="bg-amber-500 h-1.5 rounded-full"
                  style={{ width: `${data.conversion.clientsToRepeat}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}