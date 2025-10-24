import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import ScholarshipApplicationModal from '../components/ScholarshipApplicationModal'

const StudentDashboard = () => {
  const { user, signOut } = useAuth()
  const [studentProfile, setStudentProfile] = useState(null)
  const [scholarshipData, setScholarshipData] = useState(null)
  const [showApplicationModal, setShowApplicationModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudentData()
  }, [])

  const fetchStudentData = async () => {
    try {
      // Fetch student profile
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError) throw profileError
      setStudentProfile(profile)

      // Fetch scholarship data if exists
      const { data: scholarship, error: scholarshipError } = await supabase
        .from('scholarships')
        .select('*')
        .eq('student_id', user.id)
        .single()

      if (!scholarshipError && scholarship) {
        setScholarshipData(scholarship)
      }
    } catch (error) {
      console.error('Error fetching student data:', error)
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
            <h1 className="text-2xl font-bold text-title">Student Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-secondary">
                Welcome, {studentProfile?.name || 'Student'}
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Student Profile Card */}
          <div className="card-base p-6">
            <h2 className="text-xl font-semibold text-title mb-4">Your Profile</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-secondary">Name:</span>
                <span className="ml-2 text-gray-900">{studentProfile?.name}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-secondary">Roll Number:</span>
                <span className="ml-2 text-gray-900">{studentProfile?.roll_number}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-secondary">Department:</span>
                <span className="ml-2 text-gray-900">{studentProfile?.department}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-secondary">Year of Study:</span>
                <span className="ml-2 text-gray-900">{studentProfile?.year_of_study}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-secondary">Semester:</span>
                <span className="ml-2 text-gray-900">{studentProfile?.semester}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-secondary">Phone:</span>
                <span className="ml-2 text-gray-900">{studentProfile?.phone}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-secondary">Email:</span>
                <span className="ml-2 text-gray-900">{studentProfile?.email}</span>
              </div>
            </div>
          </div>

          {/* Scholarship Status Card */}
          <div className="card-base p-6">
            <h2 className="text-xl font-semibold text-title mb-4">Scholarship Status</h2>
            
            {scholarshipData ? (
              <div className="space-y-4">
                <div>
                  <span className="text-sm font-medium text-secondary">Status:</span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                    scholarshipData.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {scholarshipData.status.toUpperCase()}
                  </span>
                </div>
                
                <div>
                  <span className="text-sm font-medium text-secondary">Amount Required:</span>
                  <span className="ml-2 text-gray-900">{formatCurrency(scholarshipData.amount_required)}</span>
                </div>
                
                <div>
                  <span className="text-sm font-medium text-secondary">Amount Collected:</span>
                  <span className="ml-2 text-gray-900">{formatCurrency(scholarshipData.amount_collected)}</span>
                </div>
                
                <div>
                  <span className="text-sm font-medium text-secondary">Progress:</span>
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${getProgressPercentage(scholarshipData.amount_collected, scholarshipData.amount_required)}%`
                        }}
                      ></div>
                    </div>
                    <p className="text-sm text-secondary mt-1">
                      {Math.round(getProgressPercentage(scholarshipData.amount_collected, scholarshipData.amount_required))}% Complete
                    </p>
                  </div>
                </div>

                {scholarshipData.description && (
                  <div>
                    <span className="text-sm font-medium text-gray-500">Description:</span>
                    <p className="mt-1 text-gray-900">{scholarshipData.description}</p>
                  </div>
                )}
              </div>
              ) : (
              <div className="text-center py-8">
                <p className="text-secondary mb-4">You haven't applied for a scholarship yet.</p>
                <button onClick={() => setShowApplicationModal(true)} className="btn-gradient">
                  Apply for Scholarship
                </button>
              </div>
            )}
          </div>
        </div>

        {/* GPA Table (if scholarship exists) */}
        {scholarshipData && (
          <div className="mt-8 card-base p-6">
            <h2 className="text-xl font-semibold text-title mb-4">Academic Performance</h2>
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
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {scholarshipData.gpa_data?.map((gpa, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        Semester {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {gpa}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          gpa >= 8.0 
                            ? 'bg-green-100 text-green-800' 
                            : gpa >= 7.0 
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {gpa >= 8.0 ? 'Excellent' : gpa >= 7.0 ? 'Good' : 'Needs Improvement'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Scholarship Application Modal */}
      {showApplicationModal && (
        <ScholarshipApplicationModal
          onClose={() => setShowApplicationModal(false)}
          onSuccess={() => {
            setShowApplicationModal(false)
            fetchStudentData()
          }}
        />
      )}
    </div>
  )
}

export default StudentDashboard
