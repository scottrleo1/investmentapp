'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { LayoutDashboard, Upload, TrendingUp, FlaskConical, FileText, Plus, Pencil, Trash2 } from 'lucide-react'
import AccountDialog from '@/components/AccountDialog'
import ReactECharts from 'echarts-for-react';

type DashboardData = {
  totalNetWorth: number
  accounts: Array<{
    id: number
    accountName: string
    institution: string
    accountType: string
    loginUrl: string | null
    balance: number
    snapshotDate: string | null
  }>
  byType: Record<string, number>
  byInstitution: Record<string, number>
  history: Array<{
    snapshotDate: string
    totalNetWorth: number
  }>
}

export default function Home() {
  const [page, setPage] = useState('dashboard')
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'add' | 'edit'>('add')
  const [selectedAccount, setSelectedAccount] = useState<any>(null)

  useEffect(() => {
    if (page === 'dashboard') {
      loadDashboard()
    }
  }, [page])

  const loadDashboard = async () => {
    try {
      const response = await fetch('/api/dashboard')
      if (!response.ok) {
        console.error('Error loading dashboard:', response.statusText)
        setData(null)
        return
      }
      const json = await response.json()
      setData(json)
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddAccount = () => {
    setSelectedAccount(null)
    setDialogMode('add')
    setDialogOpen(true)
  }

  const handleEditAccount = (account: any) => {
    setSelectedAccount(account)
    setDialogMode('edit')
    setDialogOpen(true)
  }

  const handleDeleteAccount = async (accountId: number) => {
    if (!confirm('Are you sure you want to delete this account?')) return

    try {
      await fetch(`/api/accounts/${accountId}`, { method: 'DELETE' })
      loadDashboard()
    } catch (error) {
      console.error('Error deleting account:', error)
      alert('Failed to delete account')
    }
  }

  const handleDialogSave = () => {
    loadDashboard()
  }
  
  const byTypeData = data && data.byType ? Object.keys(data.byType).map(key => ({ name: key, value: data.byType[key] })) : [];
  const byInstitutionData = data && data.byInstitution ? Object.keys(data.byInstitution).map(key => ({ name: key, value: data.byInstitution[key] })) : [];

  const historyData = data && data.history && Array.isArray(data.history)
    ? data.history.map(h => [h.snapshotDate, h.totalNetWorth])
    : [];

  const pieOptions = (title: string, data: any[]) => ({
    title: {
      text: title,
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: title,
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}: {d}%'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '20',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: data
      }
    ]
  });

  const barOptions = {
    tooltip: {
        trigger: 'axis',
        formatter: function(params: any) {
          if (params && params.length > 0) {
            const date = new Date(params[0].value[0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const value = params[0].value[1];
            return `${date}<br/>Net Worth: $${value.toLocaleString()}`;
          }
          return '';
        }
    },
    title: {
        left: 'center',
        text: 'Net Worth Over Time',
    },
    xAxis: {
        type: 'time',
    },
    yAxis: {
        type: 'value',
        axisLabel: {
          formatter: function(value: number) {
            return '$' + (value / 1000000).toFixed(1) + 'M';
          }
        }
    },
    series: [
        {
            name: 'Net Worth',
            type: 'bar',
            data: historyData || []
        }
    ]
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-gradient-to-b from-[#2c5aa0] to-[#1e3f7a] text-white flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-xl font-semibold">💰 Retirement Planner</h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setPage('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${page === 'dashboard'
                ? 'bg-white/15 text-white'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setPage('upload')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${page === 'upload'
                ? 'bg-white/15 text-white'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Upload size={20} />
            <span>Upload Snapshot</span>
          </button>
          <Link
            href="/planner"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-white/80 hover:bg-white/10 hover:text-white"
          >
            <TrendingUp size={20} />
            <span>Planner</span>
          </Link>
          <button
            onClick={() => setPage('roth')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${page === 'roth'
                ? 'bg-white/15 text-white'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FlaskConical size={20} />
            <span>Roth Lab</span>
          </button>
          <button
            onClick={() => setPage('reports')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${page === 'reports'
                ? 'bg-white/15 text-white'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FileText size={20} />
            <span>Reports</span>
          </button>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => setPage('upload')}
            className="w-full bg-white/20 hover:bg-white/30 px-4 py-3 rounded-lg transition-colors font-medium"
          >
            📤 Upload New Snapshot
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {page === 'dashboard' && (
          <div className="p-10">
            {loading ? (
              <div className="text-center py-20">
                <div className="text-2xl">Loading...</div>
              </div>
            ) : data ? (
              <>
                {/* Header */}
                <div className="mb-10">
                  <h1 className="text-5xl font-bold text-gray-900">
                    ${(data.totalNetWorth || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </h1>
                  <p className="text-sm text-gray-500 mt-2">
                    As of {data.accounts?.[0]?.snapshotDate ? new Date(data.accounts[0].snapshotDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                  </p>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div className="bg-white p-6 rounded-xl shadow-sm">
                    <ReactECharts option={pieOptions('Net Worth by Account Type', byTypeData)} />
                  </div>

                  <div className="bg-white p-6 rounded-xl shadow-sm">
                    <ReactECharts option={pieOptions('Net Worth by Institution', byInstitutionData)} />
                  </div>
                </div>

                {/* Net Worth Over Time */}
                {historyData && historyData.length > 0 && (
                  <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
                    <ReactECharts option={barOptions} />
                  </div>
                )}

                {/* Accounts Table */}
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Accounts</h3>
                    <button
                      onClick={handleAddAccount}
                      className="flex items-center gap-2 px-4 py-2 bg-[#2c5aa0] text-white rounded-lg hover:bg-[#1e3f7a] transition-colors font-medium"
                    >
                      <Plus size={20} />
                      Add Account
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Account Name</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Institution</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                          <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Balance</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data && data.accounts && data.accounts.map((account) => (
                          <tr key={account.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 text-gray-900">{account.accountName}</td>
                            <td className="px-4 py-3 text-gray-700">{account.institution}</td>
                            <td className="px-4 py-3 text-gray-700">{account.accountType}</td>
                            <td className="px-4 py-3 text-right text-gray-900 font-medium">
                              ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-2">
                                {account.loginUrl && (
                                  <a
                                    href={account.loginUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#2c5aa0] hover:text-[#1e3f7a] font-medium text-lg"
                                    title="Login"
                                  >
                                    →
                                  </a>
                                )}
                                <button
                                  onClick={() => handleEditAccount(account)}
                                  className="p-1 text-gray-600 hover:text-[#2c5aa0] transition-colors"
                                  title="Edit"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteAccount(account.id)}
                                  className="p-1 text-gray-600 hover:text-red-600 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-600">No data available. Please upload a snapshot to get started.</p>
              </div>
            )}
          </div>
        )}

        {page === 'upload' && (
          <div className="p-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">📤 Upload Snapshot</h2>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold mb-4">Import Fidelity Full View CSV</h3>
              <p className="text-gray-600 mb-4">
                Upload your Fidelity Full View "Net worth summary" CSV export. The app will:
              </p>
              <ul className="list-disc list-inside text-gray-600 mb-6 space-y-1">
                <li>Create new accounts or update existing ones</li>
                <li>Add balance snapshots with the date from the CSV</li>
                <li>Automatically detect assets vs liabilities</li>
                <li>Archive the processed file</li>
              </ul>

              <input
                type="file"
                accept=".csv"
                id="csvFile"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return

                  const formData = new FormData()
                  formData.append('file', file)

                  try {
                    const response = await fetch('/api/import-csv', {
                      method: 'POST',
                      body: formData
                    })

                    const result = await response.json()

                    if (response.ok) {
                      alert(`✅ Import successful!\n\nCreated: ${result.created} accounts\nUpdated: ${result.updated} accounts\nTotal snapshots: ${result.total}\nSnapshot date: ${result.snapshotDate}`)
                      loadDashboard()
                      setPage('dashboard')
                    } else {
                      alert(`❌ Import failed: ${result.error}\n${result.details || ''}`)
                    }
                  } catch (error) {
                    console.error('Upload error:', error)
                    alert('❌ Failed to upload file')
                  }

                  // Reset input
                  e.target.value = ''
                }}
              />

              <label
                htmlFor="csvFile"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#2c5aa0] text-white rounded-lg hover:bg-[#1e3f7a] transition-colors cursor-pointer font-medium"
              >
                <Upload size={20} />
                Choose CSV File
              </label>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium">💡 Tip:</p>
                <p className="text-sm text-blue-800 mt-1">
                  Export from Fidelity: Full View → Net Worth → Download → CSV
                </p>
              </div>
            </div>
          </div>
        )}

        {page === 'planner' && (
          <div className="p-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">📈 Retirement Planner</h2>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <p className="text-gray-600">🚧 Phase 1: Deterministic Planner coming soon!</p>
            </div>
          </div>
        )}

        {page === 'roth' && (
          <div className="p-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">🔬 Roth Conversion Lab</h2>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <p className="text-gray-600">🚧 Phase 3: Roth Conversion Lab coming soon!</p>
            </div>
          </div>
        )}

        {page === 'reports' && (
          <div className="p-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">📋 Reports</h2>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <p className="text-gray-600">🚧 Phase 6: Reports & Scenario Comparison coming soon!</p>
            </div>
          </div>
        )}
      </div>

      {/* Account Dialog */}
      <AccountDialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleDialogSave}
        account={selectedAccount}
        mode={dialogMode}
      />
    </div>
  )
}
