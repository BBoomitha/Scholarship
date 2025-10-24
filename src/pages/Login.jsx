import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Login = () => {
  const [userType, setUserType] = useState('student')
  const [formData, setFormData] = useState({
    rollNumber: '',
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const email = userType === 'student' 
        ? `${formData.rollNumber}@student.edu` 
        : formData.email

      const { error } = await signIn(email, formData.password)
      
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

        {/* Login Card */}
  <div className="card-base p-10 text-center">
          {/* Greeting */}
          <p className="text-secondary text-base mb-2">Hello!</p>
          
          {/* Main Title */}
          <h1 className="text-2xl font-bold text-title mb-2">Good Morning</h1>
          
          {/* Subtitle */}
          <p className="text-secondary text-sm mb-8">Login Your Account</p>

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

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {userType === 'student' ? (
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
            ) : (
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

            {/* Remember & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center text-sm text-secondary">
                <input type="checkbox" className="mr-2" />
                Remember
              </label>
              <Link to="#" className="text-secondary text-sm hover:underline">
                Forgot Password?
              </Link>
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
              {loading ? 'SUBMITTING...' : 'SUBMIT'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              Create Account?{' '}
              <Link 
                to="/signup" 
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
