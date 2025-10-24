import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import StudentDetailsModal from '../components/StudentDetailsModal'
import ContributionModal from '../components/ContributionModal'

const AlumniDashboard = () => {
  const { user, signOut } = useAuth()
  const [students, setStudents] = useState([])
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [showStudentDetails, setShowStudentDetails] = useState(false)
  const [showContribution, setShowContribution] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('scholarships')
        .select(`
          *,
          users!scholarships_student_id_fkey (
            name,
            department,
            year_of_study,
            phone,
            email
          )
        `)
        .eq('status', 'active')

      if (error) throw error
      setStudents(data || [])
    } catch (error) {
      console.error('Error fetching students:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStudentClick = (student) => {
    setSelectedStudent(student)
    setShowStudentDetails(true)
  }

  const handleContribute = (student) => {
    setSelectedStudent(student)
    setShowContribution(true)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  const getProgressPercentage = (collected, required) => {
    return Math.min((collected / required) * 100, 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-top-gradient">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-2xl font-bold text-title">Alumni Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-secondary">
                Welcome, {user?.user_metadata?.name || 'Alumni'}
              </span>
              <button
                onClick={signOut}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card-base overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-title">Students Seeking Scholarships</h2>
            <p className="text-secondary">Click on a student to view their details and contribute to their scholarship fund.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount Required
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleStudentClick(student)}
                        className="text-sm font-medium text-title hover:underline cursor-pointer"
                      >
                        {student.users?.name || 'N/A'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.users?.department || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.users?.year_of_study || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(student.amount_required)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${getProgressPercentage(student.amount_collected, student.amount_required)}%`
                            }}
                          ></div>
                        </div>
                        <span className="text-xs text-secondary">
                          {Math.round(getProgressPercentage(student.amount_collected, student.amount_required))}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleContribute(student)} className="btn-gradient">
                        Contribute
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {students.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No students are currently seeking scholarships.</p>
            </div>
          )}
        </div>
      </main>

      {/* Student Details Modal */}
      {showStudentDetails && selectedStudent && (
        <StudentDetailsModal
          student={selectedStudent}
          onClose={() => setShowStudentDetails(false)}
        />
      )}

      {/* Contribution Modal */}
      {showContribution && selectedStudent && (
        <ContributionModal
          student={selectedStudent}
          onClose={() => setShowContribution(false)}
          onSuccess={fetchStudents}
        />
      )}
    </div>
  )
}

export default AlumniDashboard
