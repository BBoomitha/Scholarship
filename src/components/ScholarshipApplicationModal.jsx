import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

const ScholarshipApplicationModal = ({ onClose, onSuccess }) => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    amountRequired: '',
    description: '',
    totalCgpa: '',
    gpaData: []
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [currentSemester, setCurrentSemester] = useState(1)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleGpaChange = (semester, value) => {
    const newGpaData = [...formData.gpaData]
    newGpaData[semester - 1] = parseFloat(value) || 0
    setFormData({
      ...formData,
      gpaData: newGpaData
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Validate GPA data
      if (formData.gpaData.length === 0 || formData.gpaData.some(gpa => gpa <= 0)) {
        setError('Please enter valid GPA for all semesters')
        setLoading(false)
        return
      }

      // Create scholarship application
      const { error: scholarshipError } = await supabase
        .from('scholarships')
        .insert([{
          student_id: user.id,
          amount_required: parseFloat(formData.amountRequired),
          amount_collected: 0,
          description: formData.description,
          total_cgpa: parseFloat(formData.totalCgpa),
          gpa_data: formData.gpaData,
          status: 'active',
          created_at: new Date().toISOString()
        }])

      if (scholarshipError) throw scholarshipError

      onSuccess()
    } catch (err) {
      setError(err.message || 'An error occurred while submitting your application')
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
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Scholarship Application</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Application Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Amount Required */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount Required (₹)
              </label>
              <input
                type="number"
                name="amountRequired"
                value={formData.amountRequired}
                onChange={handleChange}
                placeholder="Enter the amount you need"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-primary-500 focus:outline-none"
                required
                min="1"
                step="0.01"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe why you need this scholarship and how it will help you..."
                rows="4"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-primary-500 focus:outline-none"
                required
              />
            </div>

            {/* Total CGPA */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total CGPA
              </label>
              <input
                type="number"
                name="totalCgpa"
                value={formData.totalCgpa}
                onChange={handleChange}
                placeholder="Enter your total CGPA"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-primary-500 focus:outline-none"
                required
                min="0"
                max="10"
                step="0.01"
              />
            </div>

            {/* Semester GPA */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semester-wise GPA
              </label>
              <p className="text-sm text-gray-500 mb-4">
                Enter your GPA for each semester (one less than current semester)
              </p>
              
              <div className="space-y-3">
                {Array.from({ length: currentSemester - 1 }, (_, i) => i + 1).map((semester) => (
                  <div key={semester} className="flex items-center space-x-3">
                    <label className="w-20 text-sm text-gray-700">
                      Sem {semester}:
                    </label>
                    <input
                      type="number"
                      value={formData.gpaData[semester - 1] || ''}
                      onChange={(e) => handleGpaChange(semester, e.target.value)}
                      placeholder="0.00"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:border-primary-500 focus:outline-none"
                      min="0"
                      max="10"
                      step="0.01"
                      required
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Current Semester */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Semester
              </label>
              <select
                value={currentSemester}
                onChange={(e) => setCurrentSemester(parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-primary-500 focus:outline-none"
              >
                {Array.from({ length: 8 }, (_, i) => i + 1).map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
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
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ScholarshipApplicationModal
