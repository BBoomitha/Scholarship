import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const Home = () => {
  const [stats, setStats] = useState({
    activeAlumni: 0,
    scholarshipsAwarded: 0,
    totalContributions: 0
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch active alumni count
        const { count: alumniCount } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('user_type', 'alumni')

        // Fetch scholarships awarded count
        const { count: scholarshipsCount } = await supabase
          .from('scholarships')
          .select('*', { count: 'exact', head: true })

        // Fetch total contributions
        const { data: contributions } = await supabase
          .from('contributions')
          .select('amount')

        const totalContributions = contributions?.reduce((sum, contribution) => 
          sum + (contribution.amount || 0), 0) || 0

        setStats({
          activeAlumni: alumniCount || 0,
          scholarshipsAwarded: scholarshipsCount || 0,
          totalContributions
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      }
    }

    fetchStats()
  }, [])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  return (
    <div className="min-h-screen bg-top-gradient">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-title">
                Alumni Scholarship Platform
              </h1>
            </div>
            <Link to="/login" className="btn-gradient">
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-title mb-4">
            Connecting Alumni with Students
          </h2>
          <p className="text-xl text-secondary max-w-3xl mx-auto">
            A platform where alumni can contribute to student scholarships and help 
            the next generation achieve their academic dreams.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="card-base p-8 text-center">
            <div className="text-4xl font-bold text-title mb-2">
              {stats.activeAlumni}
            </div>
            <div className="text-secondary text-lg">Active Alumni</div>
            <div className="text-sm text-secondary mt-2">
              Alumni actively participating in the platform
            </div>
          </div>

          <div className="card-base p-8 text-center">
            <div className="text-4xl font-bold text-title mb-2">
              {stats.scholarshipsAwarded}
            </div>
            <div className="text-secondary text-lg">Scholarships Awarded</div>
            <div className="text-sm text-secondary mt-2">
              Students who received financial support
            </div>
          </div>

          <div className="card-base p-8 text-center">
            <div className="text-4xl font-bold text-title mb-2">
              {formatCurrency(stats.totalContributions)}
            </div>
            <div className="text-secondary text-lg">Total Contributions</div>
            <div className="text-sm text-secondary mt-2">
              Amount contributed by alumni
            </div>
          </div>
        </div>

        {/* Description Card */}
        <div className="card-base p-8">
          <h3 className="text-2xl font-bold text-title mb-4">About Our Platform</h3>
          <div className="prose prose-lg text-secondary">
            <p className="mb-4">
              Our Alumni Scholarship Platform serves as a bridge between successful alumni 
              and current students in need of financial assistance. Alumni can contribute 
              to specific student scholarship funds, track the impact of their donations, 
              and help shape the future of education.
            </p>
            <p className="mb-4">
              Students can apply for scholarships by providing their academic details, 
              financial needs, and goals. The platform ensures transparency in the 
              scholarship process and helps build a strong community of support.
            </p>
            
          </div>
        </div>
      </main>
    </div>
  )
}

export default Home
