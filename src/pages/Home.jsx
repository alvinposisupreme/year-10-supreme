import { useState, useEffect } from 'react'
import { getUserClass } from '../utils/preferences'

function Home() {
  const [streakDays, setStreakDays] = useState(0)
  const [lastVisit, setLastVisit] = useState(null)
  const [userClass, setUserClass] = useState(null)

  useEffect(() => {
    // Load user class
    const cls = getUserClass()
    setUserClass(cls)

    // Streak tracking
    const today = new Date().toDateString()
    const lastVisitDate = localStorage.getItem('lastVisit')
    const currentStreak = parseInt(localStorage.getItem('visitStreak') || '0')

    if (lastVisitDate === today) {
      // Already visited today
      setStreakDays(currentStreak)
    } else {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      
      if (lastVisitDate === yesterday.toDateString()) {
        // Visited yesterday, increment streak
        const newStreak = currentStreak + 1
        setStreakDays(newStreak)
        localStorage.setItem('visitStreak', newStreak.toString())
      } else {
        // Streak broken, reset to 1
        setStreakDays(1)
        localStorage.setItem('visitStreak', '1')
      }
      
      localStorage.setItem('lastVisit', today)
    }

    setLastVisit(lastVisitDate)
  }, [])

  // Calculate completion percentage (mock data for now)
  const completionPercentage = 60 // Will be dynamic with real data

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Section with Streak */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-lg p-4 sm:p-8 text-white relative overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold mb-2">Welcome Back! 👋</h1>
              <p className="text-base sm:text-xl opacity-90">
                {userClass ? `Year ${userClass}` : 'Year 10'} - Supreme Education Foundation School
              </p>
            </div>
            
            {/* Streak Counter */}
            {streakDays > 0 && (
              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3 text-center border border-white/30">
                <div className="text-3xl mb-1">🔥</div>
                <div className="text-2xl font-bold">{streakDays}</div>
                <div className="text-xs opacity-90">day streak</div>
              </div>
            )}
          </div>
          
          <p className="text-sm sm:text-base opacity-75">
            Stay organized, collaborate, and succeed together
          </p>
        </div>
      </div>

      {/* Weekly Progress */}
      <div className="bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">This Week's Progress</h2>
            <p className="text-sm text-gray-400 mt-1">Keep up the great work!</p>
          </div>
          <div className="text-3xl">{completionPercentage >= 80 ? '🌟' : '📈'}</div>
        </div>
        
        {/* Progress Bar */}
        <div className="relative">
          <div className="w-full h-4 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${completionPercentage}%` }}
            >
              <div className="h-full w-full animate-pulse bg-white/20"></div>
            </div>
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-400">
            <span>Assignments Completed</span>
            <span className="font-semibold text-green-400">{completionPercentage}%</span>
          </div>
        </div>
        
        {/* Encouraging message */}
        <div className="mt-4 text-sm text-gray-300">
          {completionPercentage >= 80 && "🎉 Amazing! You're crushing it this week!"}
          {completionPercentage >= 50 && completionPercentage < 80 && "💪 You're doing great! Keep going!"}
          {completionPercentage < 50 && "🌱 You've got this! One step at a time."}
        </div>
      </div>

      {/* Quick Stats with animations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <StatCard
          title="Active Assignments"
          value="5"
          icon="📝"
          color="green"
          subtitle="2 due this week"
          trend="+2 from last week"
        />
        <StatCard
          title="Classmate Votes"
          value="12"
          icon="🗳️"
          color="emerald"
          subtitle="You're a top helper!"
          trend="+5 this week"
        />
        <StatCard
          title="Solutions Shared"
          value="8"
          icon="✅"
          color="teal"
          subtitle="Great teamwork"
          trend="3 added today"
        />
      </div>

      {/* Recent Activity with timestamps */}
      <div className="bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Recent Activity</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live updates</span>
          </div>
        </div>
        <div className="space-y-3">
          <ActivityItem
            title="Math Assignment Due Soon"
            description="Chapter 5 exercises - Due in 2 days"
            time="2 hours ago"
            isNew={true}
          />
          <ActivityItem
            title="New Homework Suggestion"
            description="Physics lab report - Voting open"
            time="5 hours ago"
            isNew={true}
          />
          <ActivityItem
            title="Solution Released"
            description="English essay guidelines now available"
            time="1 day ago"
            isNew={false}
          />
        </div>
      </div>

      {/* Motivational Quote */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-lg p-6 border-l-4 border-green-500">
        <div className="flex items-start space-x-4">
          <div className="text-4xl">💡</div>
          <div>
            <p className="text-lg italic text-gray-200">
              "Success is the sum of small efforts repeated day in and day out."
            </p>
            <p className="text-sm text-gray-400 mt-2">— Robert Collier</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, color, subtitle, trend }) {
  const colorClasses = {
    green: 'bg-green-900/50 border-green-700 hover:bg-green-900/70',
    emerald: 'bg-emerald-900/50 border-emerald-700 hover:bg-emerald-900/70',
    teal: 'bg-teal-900/50 border-teal-700 hover:bg-teal-900/70',
  }

  return (
    <div className={`${colorClasses[color]} border rounded-lg p-6 transition-all duration-300 hover:scale-105 cursor-pointer`}>
      <div className="flex items-center justify-between mb-3">
        <div className="text-4xl">{icon}</div>
        <div className="text-3xl font-bold">{value}</div>
      </div>
      <p className="text-gray-300 text-sm font-medium mb-1">{title}</p>
      {subtitle && <p className="text-gray-400 text-xs mb-2">{subtitle}</p>}
      {trend && (
        <div className="flex items-center space-x-1 text-xs text-green-400">
          <span>↗</span>
          <span>{trend}</span>
        </div>
      )}
    </div>
  )
}

function ActivityItem({ title, description, time, isNew }) {
  return (
    <div className="flex items-start space-x-3 p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-all duration-200 border-l-2 border-green-500 group cursor-pointer">
      <div className="flex-1">
        <div className="flex items-center space-x-2 mb-1">
          <h3 className="font-semibold text-white group-hover:text-green-400 transition-colors">{title}</h3>
          {isNew && (
            <span className="px-2 py-0.5 bg-green-600 text-white text-xs rounded-full animate-pulse">
              New
            </span>
          )}
        </div>
        <p className="text-gray-400 text-sm">{description}</p>
      </div>
      <span className="text-gray-500 text-xs whitespace-nowrap">{time}</span>
    </div>
  )
}

export default Home
