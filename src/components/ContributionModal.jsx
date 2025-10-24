import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

const ContributionModal = ({ student, onClose, onSuccess }) => {
  const { user } = useAuth()
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const contributionAmount = parseFloat(amount)
      
      if (contributionAmount <= 0) {
        setError('Please enter a valid amount')
        setLoading(false)
        return
      }

      // Add contribution
      const { error: contributionError } = await supabase
        .from('contributions')
        .insert([{
          alumni_id: user.id,
          scholarship_id: student.id,
          amount: contributionAmount,
          message: message,
          created_at: new Date().toISOString()
        }])

      if (contributionError) throw contributionError

      // Update scholarship amount collected
      const { error: updateError } = await supabase
        .from('scholarships')
        .update({
          amount_collected: student.amount_collected + contributionAmount
        })
        .eq('id', student.id)

      if (updateError) throw updateError

      onSuccess()
      onClose()
    } catch (err) {
      setError(err.message || 'An error occurred while processing your contribution')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Contribute to Scholarship</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Student Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">{student?.users?.name}</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p><span className="font-medium">Department:</span> {student?.users?.department}</p>
              <p><span className="font-medium">Year:</span> {student?.users?.year_of_study}</p>
              <p><span className="font-medium">Amount Required:</span> {formatCurrency(student?.amount_required)}</p>
              <p><span className="font-medium">Amount Collected:</span> {formatCurrency(student?.amount_collected)}</p>
              <p><span className="font-medium">Remaining:</span> {formatCurrency(student?.amount_required - student?.amount_collected)}</p>
            </div>
          </div>

          {/* Contribution Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contribution Amount (₹)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-primary-500 focus:outline-none"
                required
                min="1"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a message of encouragement..."
                rows="3"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-primary-500 focus:outline-none"
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm">
                {error}
              </div>
            )}

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white py-2 px-4 rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Contribute'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ContributionModal
