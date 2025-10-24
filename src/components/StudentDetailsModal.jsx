import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const StudentDetailsModal = ({ student, onClose }) => {
  const [gpaData, setGpaData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (student?.gpa_data) {
      setGpaData(student.gpa_data)
      setLoading(false)
    } else {
      setLoading(false)
    }
  }, [student])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Student Details</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Student Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Name:</span>
                <p className="text-lg text-gray-900">{student?.users?.name}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Department:</span>
                <p className="text-lg text-gray-900">{student?.users?.department}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Year:</span>
                <p className="text-lg text-gray-900">{student?.users?.year_of_study}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Phone:</span>
                <p className="text-lg text-gray-900">{student?.users?.phone}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Email:</span>
                <p className="text-lg text-gray-900">{student?.users?.email}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Total CGPA:</span>
                <p className="text-lg text-gray-900">{student?.total_cgpa || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Amount Required:</span>
                <p className="text-lg text-gray-900">{formatCurrency(student?.amount_required)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Amount Collected:</span>
                <p className="text-lg text-gray-900">{formatCurrency(student?.amount_collected)}</p>
              </div>
            </div>
          </div>

          {/* GPA Table */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Semester-wise GPA</h3>
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
              </div>
            ) : gpaData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Semester
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        GPA
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Grade
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {gpaData.map((gpa, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          Semester {index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {gpa}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            gpa >= 9.0 
                              ? 'bg-green-100 text-green-800' 
                              : gpa >= 8.0 
                              ? 'bg-blue-100 text-blue-800'
                              : gpa >= 7.0 
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {gpa >= 9.0 ? 'A+' : gpa >= 8.0 ? 'A' : gpa >= 7.0 ? 'B+' : 'B'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No GPA data available</p>
            )}
          </div>

          {/* Scholarship Description */}
          {student?.description && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Scholarship Description</h3>
              <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                {student.description}
              </p>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentDetailsModal
