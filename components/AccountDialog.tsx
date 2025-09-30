'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

type Account = {
  id?: number
  accountName: string
  institution: string
  accountType: string
  category: 'asset' | 'liability'
  loginUrl?: string
  assetClass?: string
  initialBalance?: number
}

type Props = {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  account?: Account | null
  mode: 'add' | 'edit'
}

const ASSET_TYPES = [
  '401k Pre-Tax',
  'Traditional IRA',
  'Roth IRA',
  'Taxable Brokerage',
  'Taxable Joint',
  '529 Plan',
  'HSA',
  'Cash',
  'Checking',
  'Savings',
  'Real Estate',
  'Vehicle',
  'Other Asset'
]

const LIABILITY_TYPES = [
  'Mortgage',
  'Car Loan',
  'Credit Card',
  'Student Loan',
  'Personal Loan',
  'Other Liability'
]

export default function AccountDialog({ isOpen, onClose, onSave, account, mode }: Props) {
  const [formData, setFormData] = useState<Account>({
    accountName: '',
    institution: '',
    accountType: '',
    category: 'asset',
    loginUrl: '',
    assetClass: '',
    initialBalance: 0
  })

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (account && mode === 'edit') {
      setFormData({
        ...account,
        initialBalance: 0 // Don't show balance in edit mode
      })
    } else {
      setFormData({
        accountName: '',
        institution: '',
        accountType: '',
        category: 'asset',
        loginUrl: '',
        assetClass: '',
        initialBalance: 0
      })
    }
  }, [account, mode, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (mode === 'add') {
        await fetch('/api/accounts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
      } else if (mode === 'edit' && account?.id) {
        await fetch(`/api/accounts/${account.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
      }

      onSave()
      onClose()
    } catch (error) {
      console.error('Error saving account:', error)
      alert('Failed to save account')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const typeOptions = formData.category === 'asset' ? ASSET_TYPES : LIABILITY_TYPES

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            {mode === 'add' ? 'Add Account' : 'Edit Account'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category *
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  value="asset"
                  checked={formData.category === 'asset'}
                  onChange={(e) => setFormData({ ...formData, category: 'asset', accountType: '' })}
                  className="w-4 h-4"
                />
                <span>Asset</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  value="liability"
                  checked={formData.category === 'liability'}
                  onChange={(e) => setFormData({ ...formData, category: 'liability', accountType: '' })}
                  className="w-4 h-4"
                />
                <span>Liability</span>
              </label>
            </div>
          </div>

          {/* Account Name & Institution */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Account Name *
              </label>
              <input
                type="text"
                required
                value={formData.accountName}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., UBS Joint Account"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Institution *
              </label>
              <input
                type="text"
                required
                value={formData.institution}
                onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., UBS"
              />
            </div>
          </div>

          {/* Account Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Type *
            </label>
            <select
              required
              value={formData.accountType}
              onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select type...</option>
              {typeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Login URL */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Login URL
            </label>
            <input
              type="url"
              value={formData.loginUrl}
              onChange={(e) => setFormData({ ...formData, loginUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://..."
            />
          </div>

          {/* Asset Class (only for assets) */}
          {formData.category === 'asset' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Asset Class (optional)
              </label>
              <select
                value={formData.assetClass || ''}
                onChange={(e) => setFormData({ ...formData, assetClass: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select asset class...</option>
                <option value="US Stocks">US Stocks</option>
                <option value="International Stocks">International Stocks</option>
                <option value="Bonds">Bonds</option>
                <option value="Cash">Cash</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Other">Other</option>
              </select>
            </div>
          )}

          {/* Initial Balance (only for add mode) */}
          {mode === 'add' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Initial Balance
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.initialBalance || ''}
                onChange={(e) => setFormData({ ...formData, initialBalance: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#2c5aa0] text-white rounded-lg hover:bg-[#1e3f7a] transition-colors font-medium disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Saving...' : mode === 'add' ? 'Add Account' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}