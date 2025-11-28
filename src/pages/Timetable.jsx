import { useState, useEffect } from 'react'
import timetableData from '../data/timetable.json'
import { getUserClass, canViewOtherClasses } from '../utils/preferences'

// Period timings for Supreme Education Foundation School
const PERIOD_TIMES = {
  "assembly": { start: '7:25 AM', end: '8:05 AM', label: 'Assembly' },
  1: { start: '8:05 AM', end: '8:45 AM' },
  2: { start: '8:45 AM', end: '9:25 AM' },
  3: { start: '9:25 AM', end: '10:05 AM' },
  4: { start: '10:05 AM', end: '10:45 AM' },
  'break1': { start: '10:25 AM', end: '10:50 AM', label: 'Mask/Tuckshop Break' },
  5: { start: '11:40 AM', end: '12:15 PM' },
  6: { start: '12:15 PM', end: '12:50 PM' },
  7: { start: '12:50 PM', end: '1:25 PM' },
  8: { start: '1:25 PM', end: '2:00 PM' },
  'lunch': { start: '2:00 PM', end: '2:35 PM', label: 'Lunch' },
  9: { start: '2:35 PM', end: '3:00 PM' },
  10: { start: '3:00 PM', end: '3:35 PM' },
}

function Timetable() {
  const [selectedDay, setSelectedDay] = useState('Monday')
  const [selectedClass, setSelectedClass] = useState(null)
  const [userClass, setUserClass] = useState(null)
  const [canViewOthers, setCanViewOthers] = useState(false)

  // Load user's saved preferences
  useEffect(() => {
    const savedClass = getUserClass()
    const viewOthers = canViewOtherClasses()
    setUserClass(savedClass || null)
    setCanViewOthers(viewOthers)
    if (savedClass) {
      setSelectedClass(savedClass)
    }
  }, [])

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  const classes = ['10A', '10B', '10C', '10D']

  // Filter classes based on permissions
  const availableClasses = canViewOthers ? classes : userClass ? [userClass] : []

  // Get class-specific timetable
  const classTimetable = selectedClass ? (timetableData[selectedClass]?.[selectedDay] || []) : []
  
  // Get shared timetable entries for this class
  const sharedTimetable = selectedClass ? (timetableData.shared?.[selectedDay]?.filter(entry => {
    if (entry.classes && Array.isArray(entry.classes)) {
      return entry.classes.includes(selectedClass)
    }
    return true
  }) || []) : []

  // Get global timetable entries (apply to all classes, all days)
  const globalTimetable = timetableData.global || []

  // Combine and sort by period
  const allPeriods = [...classTimetable, ...sharedTimetable, ...globalTimetable].sort((a, b) => {
    // Get the first period number from each entry
    const getPeriodNum = (entry) => {
      if (entry.period !== undefined) {
        // Handle string periods like 'break1', 'lunch'
        if (entry.period === 'assembly') return 0
        if (entry.period === 'break1') return 4.5 // After period 4
        if (entry.period === 'lunch') return 8.5 // After period 8
        return Number(entry.period)
      }
      if (entry.periods && entry.periods.length > 0) {
        return entry.periods[0]
      }
      return 999
    }
    
    return getPeriodNum(a) - getPeriodNum(b)
  })

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Class Timetable</h1>
        <p className="text-sm sm:text-base text-gray-400">Supreme Education Foundation School, 23 Emmanuel Keshi Street, Lagos</p>
      </div>

      {/* Setup Warning */}
      {!userClass && (
        <div className="bg-orange-900/50 border border-orange-700 rounded-lg p-4">
          <p className="text-sm text-orange-300">
            ⚙️ Please select your class in <a href="/settings" className="underline">Settings</a> to view your timetable.
          </p>
        </div>
      )}

      {/* Permission Warning */}
      {!canViewOthers && selectedClass && selectedClass !== userClass && (
        <div className="bg-orange-900/50 border border-orange-700 rounded-lg p-4">
          <p className="text-sm text-orange-300">
            ⚠️ You can only view your own class ({userClass}). Enable "View Other Classes" in Settings to see other timetables.
          </p>
        </div>
      )}

      {/* Class Selector */}
      {availableClasses.length > 0 && (
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {availableClasses.map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedClass === cls
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {cls}
              {cls === userClass && <span className="ml-1 text-xs">(You)</span>}
            </button>
          ))}
          {!canViewOthers && (
            <div className="px-4 py-2 text-gray-500 text-sm flex items-center">
              🔒 Other classes locked
            </div>
          )}
        </div>
      )}

      {/* Day Selector */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {days.map((day) => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-bold whitespace-nowrap transition-colors text-sm sm:text-base ${
              selectedDay === day
                ? 'bg-green-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Timetable Display - Using Flexbox Layout */}
      {selectedClass && allPeriods.length > 0 ? (
        <div className="bg-gray-800 rounded-lg overflow-x-auto">
          <div className="min-w-max">
            {/* Display periods as cards */}
            <div className="space-y-2 p-4">
              {allPeriods.map((entry, index) => (
                <PeriodCard key={index} {...entry} selectedClass={selectedClass} />
              ))}
            </div>
          </div>
        </div>
      ) : selectedClass ? (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <p className="text-gray-400">No timetable data for this day yet.</p>
          <p className="text-gray-500 text-sm mt-2">Add your schedule to see it here!</p>
        </div>
      ) : null}

      {/* Legend */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h3 className="font-semibold mb-3">Period Types</h3>
        <div className="flex flex-wrap gap-4">
          <LegendItem color="blue" label="Normal Class" />
          <LegendItem color="green" label="STEM Class" />
          <LegendItem color="purple" label="Elective Class" />
          <LegendItem color="orange" label="Extra Math Class" />
          <LegendItem color="cyan" label="Vocational Class" />
          <LegendItem color="yellow" label="Trade Class" />
          <LegendItem color="red" label="Assembly" />
          <LegendItem color="gray" label="Non-Class Activity" />
        </div>
      </div>
    </div>
  )
}

function PeriodCard({ period, periods, subject, subjects, type, classes, selectedClass }) {
  // Get time range for the period(s)
  const getTimeRange = () => {
    if (periods && periods.length > 0) {
      const firstPeriod = periods[0]
      const lastPeriod = periods[periods.length - 1]
      const startTime = PERIOD_TIMES[firstPeriod]?.start
      const endTime = PERIOD_TIMES[lastPeriod]?.end
      return startTime && endTime ? `${startTime} - ${endTime}` : 'Time TBD'
    } else if (period !== undefined) {
      const timing = PERIOD_TIMES[period]
      return timing ? `${timing.start} - ${timing.end}` : 'Time TBD'
    }
    return 'Time TBD'
  }

  // Handle period display
  const periodDisplay = periods 
    ? `Period${periods.length > 1 ? 's' : ''} ${periods.join('-')}`
    : period === 'assembly' 
    ? 'Assembly'
    : period === 'break1' 
    ? 'Tuckshop Break'
    : period === 'lunch'
    ? 'Lunch'
    : `Period ${period}`

  const timeRange = getTimeRange()

  // Handle both single subject and multiple subjects (electives)
  const isElective = subjects && subjects.length > 0
  const displaySubject = isElective ? subjects.join(' / ') : subject

  // Check if this is a shared period
  const isShared = classes && Array.isArray(classes)

  const typeColors = {
    core: 'bg-blue-900/70 border-blue-700',
    stem: 'bg-green-900/70 border-green-700',
    elective: 'bg-purple-900/70 border-purple-700',
    math: 'bg-orange-900/70 border-orange-700',
    free: 'bg-gray-700/70 border-gray-600',
    vocational: 'bg-cyan-900/70 border-cyan-700',
    trade: 'bg-yellow-900/70 border-yellow-700',
    assembly: 'bg-red-900/70 border-red-700',
  }

  const typeLabels = {
    core: 'Normal Class',
    stem: 'STEM Class',
    elective: 'Elective Class',
    math: 'Extra Math Class',
    free: 'Non-Class Activity',
    vocational: 'Vocational Class',
    trade: 'Trade Class',
    assembly: 'Assembly',
  }

  return (
    <div className={`${typeColors[type] || 'bg-gray-800 border-gray-700'} border-2 rounded-lg p-3 sm:p-4`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-bold bg-gray-900/50 px-2 py-1 rounded">{periodDisplay}</span>
            <span className="text-xs text-gray-300">{timeRange}</span>
            {typeLabels[type] && (
              <span className="text-xs bg-gray-900/50 px-2 py-1 rounded">
                {typeLabels[type]}
              </span>
            )}
          </div>
          <h3 className="text-lg sm:text-xl font-bold mb-1">{displaySubject}</h3>
          {isElective && (
            <p className="text-sm text-gray-300 opacity-75">Choose one from these options</p>
          )}
          {isShared && (
            <p className="text-sm text-gray-300 opacity-75 mt-1">
              Shared with: {classes.filter(c => c !== selectedClass).join(', ')}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function LegendItem({ color, label }) {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    cyan: 'bg-cyan-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    gray: 'bg-gray-500',
  }

  return (
    <div className="flex items-center space-x-2">
      <div className={`w-3 h-3 rounded ${colors[color]}`}></div>
      <span className="text-sm text-gray-400">{label}</span>
    </div>
  )
}

export default Timetable
