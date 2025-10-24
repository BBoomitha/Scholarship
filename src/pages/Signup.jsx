import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Signup = () => {
  const [userType, setUserType] = useState('student')
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    // Student fields
    yearOfStudy: '',
    semester: '',
    phone: '',
    department: '',
    // Alumni fields
    passedOutYear: '',
    linkedinProfile: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    try {
      const email = userType === 'student' 
        ? `${formData.rollNumber}@student.edu` 
        : formData.email

      const userData = {
        name: formData.name,
        roll_number: formData.rollNumber,
        user_type: userType,
        phone: formData.phone,
        department: formData.department,
        ...(userType === 'student' ? {
          year_of_study: formData.yearOfStudy,
          semester: formData.semester
        } : {
          passed_out_year: formData.passedOutYear,
          linkedin_profile: formData.linkedinProfile
        })
      }

      const { error } = await signUp(email, formData.password, userData)
      
      if (error) {
        setError(error.message)
      } else {
        // Redirect based on user type
        if (userType === 'student') {
          navigate('/student-dashboard')
        } else {
          navigate('/alumni-dashboard')
        }
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen bg-top-gradient flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back to Home Link */}
        <Link to="/" className="text-secondary text-sm underline hover:text-gray-700 mb-6 block">
          ← Back to Home
        </Link>

        {/* Signup Card */}
  <div className="card-base p-10 text-center">
          {/* Greeting */}
          <p className="text-secondary text-base mb-2">Hello!</p>
          
          {/* Main Title */}
          <h1 className="text-2xl font-bold text-title mb-2">Good Morning</h1>
          
          {/* Subtitle */}
          <p className="text-secondary text-sm mb-8">Create Your Account</p>

          {/* User Type Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-8">
            <button
              type="button"
              onClick={() => setUserType('student')}
              className={`flex-1 py-2.5 px-4 rounded-md font-semibold text-sm transition-all duration-200 ${
                userType === 'student'
                  ? 'btn-gradient'
                  : 'text-secondary hover:text-gray-800'
              }`}
            >
              STUDENT
            </button>
            <button
              type="button"
              onClick={() => setUserType('alumni')}
              className={`flex-1 py-2.5 px-4 rounded-md font-semibold text-sm transition-all duration-200 ${
                userType === 'alumni'
                  ? 'btn-gradient'
                  : 'text-secondary hover:text-gray-800'
              }`}
            >
              ALUMNI
            </button>
          </div>

          {/* Signup Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-left text-secondary text-sm mb-2">
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                className="w-full input-underline focus:outline-none"
                required
              />
            </div>

            {/* Roll Number */}
            <div>
              <label className="block text-left text-secondary text-sm mb-2">
                Roll Number
              </label>
              <input
                type="text"
                name="rollNumber"
                value={formData.rollNumber}
                onChange={handleChange}
                placeholder="Enter your roll number"
                className="w-full input-underline focus:outline-none"
                required
              />
            </div>

            {/* Email (for alumni) */}
            {userType === 'alumni' && (
              <div>
                <label className="block text-left text-secondary text-sm mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full input-underline focus:outline-none"
                  required
                />
              </div>
            )}

            {/* Phone */}
            <div>
              <label className="block text-left text-secondary text-sm mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                className="w-full input-underline focus:outline-none"
                required
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-left text-secondary text-sm mb-2">
                Department
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Enter your department"
                className="w-full input-underline focus:outline-none"
                required
              />
            </div>

            {/* Student specific fields */}
            {userType === 'student' && (
              <>
                <div>
                  <label className="block text-left text-secondary text-sm mb-2">
                    Year of Study
                  </label>
                    <input
                    type="number"
                    name="yearOfStudy"
                    value={formData.yearOfStudy}
                    onChange={handleChange}
                    placeholder="Enter your year of study"
                      className="w-full input-underline focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-left text-secondary text-sm mb-2">
                    Semester
                  </label>
                  <input
                    type="number"
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    placeholder="Enter your semester"
                    className="w-full input-underline focus:outline-none"
                    required
                  />
                </div>
              </>
            )}

            {/* Alumni specific fields */}
            {userType === 'alumni' && (
              <>
                <div>
                  <label className="block text-left text-secondary text-sm mb-2">
                    Passed Out Year
                  </label>
                  <input
                    type="number"
                    name="passedOutYear"
                    value={formData.passedOutYear}
                    onChange={handleChange}
                    placeholder="Enter your passed out year"
                    className="w-full input-underline focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-left text-secondary text-sm mb-2">
                    LinkedIn Profile
                  </label>
                  <input
                    type="url"
                    name="linkedinProfile"
                    value={formData.linkedinProfile}
                    onChange={handleChange}
                    placeholder="Enter your LinkedIn profile URL"
                    className="w-full input-underline focus:outline-none"
                    required
                  />
                </div>
              </>
            )}

            {/* Password */}
            <div>
              <label className="block text-left text-secondary text-sm mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full input-underline focus:outline-none"
                required
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-left text-secondary text-sm mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                className="w-full input-underline focus:outline-none"
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="text-red-500 text-sm text-center">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gradient disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link 
                to="/login" 
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
