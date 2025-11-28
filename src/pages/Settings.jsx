import { useState, useEffect } from 'react'

// Default preferences
const DEFAULT_PREFERENCES = {
  course: {
    class: null, // N/A by default
    viewOtherClasses: false,
  },
  subjects: {
    trade: null, // N/A by default
    math: null, // N/A by default
    vocational: null, // N/A by default
    elective: null, // N/A by default
  },
  display: {
    compactMode: false,
    showCompletedAssignments: true,
  }
}

// Stream is determined by class
const CLASS_STREAMS = {
  '10A': 'Science',
  '10B': 'Science',
  '10C': 'Commerce',
  '10D': 'Arts'
}

function Settings() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES)
  const [saveStatus, setSaveStatus] = useState('')

  // Get stream based on selected class
  const currentStream = preferences.course.class ? CLASS_STREAMS[preferences.course.class] : null

  // Load preferences from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('year10supreme_preferences')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setPreferences(parsed)
      } catch (error) {
        console.error('Error loading preferences:', error)
      }
    }
  }, [])

  // Save preferences to localStorage
  const savePreferences = () => {
    try {
      localStorage.setItem('year10supreme_preferences', JSON.stringify(preferences))
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus(''), 2000)
    } catch (error) {
      console.error('Error saving preferences:', error)
      setSaveStatus('error')
      setTimeout(() => setSaveStatus(''), 2000)
    }
  }

  // Reset to defaults
  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES)
    localStorage.removeItem('year10supreme_preferences')
    setSaveStatus('reset')
    setTimeout(() => setSaveStatus(''), 2000)
  }

  const updateCourse = (field, value) => {
    setPreferences(prev => ({
      ...prev,
      course: {
        ...prev.course,
        [field]: value
      }
    }))
  }

  const updateSubject = (type, value) => {
    setPreferences(prev => ({
      ...prev,
      subjects: {
        ...prev.subjects,
        [type]: value
      }
    }))
  }

  const toggleDisplay = (setting) => {
    setPreferences(prev => ({
      ...prev,
      display: {
        ...prev.display,
        [setting]: !prev.display[setting]
      }
    }))
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Settings</h1>
        <p className="text-gray-400">Customize your experience</p>
      </div>

      {/* Save Status Alert */}
      {saveStatus && (
        <div className={`rounded-lg p-4 ${
          saveStatus === 'saved' ? 'bg-green-900/50 border border-green-700' :
          saveStatus === 'reset' ? 'bg-blue-900/50 border border-blue-700' :
          'bg-red-900/50 border border-red-700'
        }`}>
          <p className="text-sm font-medium">
            {saveStatus === 'saved' && '✅ Settings saved successfully!'}
            {saveStatus === 'reset' && '🔄 Settings reset to defaults'}
            {saveStatus === 'error' && '❌ Error saving settings'}
          </p>
        </div>
      )}

      {/* Course Settings */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Course</h2>
        <p className="text-gray-400 text-sm mb-4">
          Select your class - your stream is automatically determined
        </p>
        
        <div className="space-y-4">
          {/* Class Selection with Stream Info */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Class
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['10A', '10B', '10C', '10D'].map(cls => {
                const stream = CLASS_STREAMS[cls]
                return (
                  <button
                    key={cls}
                    onClick={() => updateCourse('class', cls)}
                    className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                      preferences.course.class === cls
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <div>Year {cls}</div>
                    <div className="text-xs mt-1 opacity-75">{stream}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Current Stream Display */}
          {preferences.course.class ? (
            <div className="bg-gray-700/50 rounded-lg p-4 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Your Stream</p>
                  <p className="text-lg font-semibold text-white mt-1">{currentStream}</p>
                </div>
                <div className="text-3xl">
                  {currentStream === 'Science' && '🔬'}
                  {currentStream === 'Commerce' && '💼'}
                  {currentStream === 'Arts' && '🎨'}
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Stream is automatically set based on your class
              </p>
            </div>
          ) : (
            <div className="bg-gray-700/50 rounded-lg p-4 border-l-4 border-gray-500">
              <p className="text-sm text-gray-400">Select your class to see your stream</p>
            </div>
          )}

          {/* View Other Classes Toggle */}
          <div className="pt-2">
            <ToggleItem
              label="View Other Classes"
              description="Allow checking timetables and assignments for classes you're not in"
              enabled={preferences.course.viewOtherClasses}
              onToggle={() => updateCourse('viewOtherClasses', !preferences.course.viewOtherClasses)}
            />
          </div>
        </div>
      </div>

      {/* Subject Types */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Subject Choices</h2>
        <p className="text-gray-400 text-sm mb-4">
          Select which subjects you're taking to filter relevant content
        </p>
        
        <div className="space-y-6">
          {/* Trade */}
          <SubjectChoice
            label="Trade"
            value={preferences.subjects.trade}
            options={[
              'Catering Crafts',
              'Fisheries',
              'Data Processing',
              'Garment Making',
              'Photography'
            ]}
            onChange={(value) => updateSubject('trade', value)}
            color="blue"
          />

          {/* Math */}
          <SubjectChoice
            label="Mathematics"
            value={preferences.subjects.math}
            options={[
              'Further Mathematics',
              'Foundation Mathematics'
            ]}
            onChange={(value) => updateSubject('math', value)}
            color="orange"
          />

          {/* Vocational */}
          <SubjectChoice
            label="Vocational"
            value={preferences.subjects.vocational}
            options={[
              'Technical Drawing',
              'Visual Arts',
              'Music',
              'Agricultural Science',
              'Food & Nutrition',
              'Home Management'
            ]}
            onChange={(value) => updateSubject('vocational', value)}
            color="green"
          />

          {/* Elective */}
          <SubjectChoice
            label="Elective"
            value={preferences.subjects.elective}
            options={[
              'Geography',
              'Literature',
              'French',
              'Yoruba',
              'Igbo'
            ]}
            onChange={(value) => updateSubject('elective', value)}
            color="purple"
          />
        </div>
      </div>

      {/* Display Settings */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Display</h2>
        <div className="space-y-3">
          <ToggleItem
            label="Compact Mode"
            description="Show more content with less spacing"
            enabled={preferences.display.compactMode}
            onToggle={() => toggleDisplay('compactMode')}
          />
          <ToggleItem
            label="Show Completed Assignments"
            description="Display finished assignments in the list"
            enabled={preferences.display.showCompletedAssignments}
            onToggle={() => toggleDisplay('showCompletedAssignments')}
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end space-x-3">
        <button 
          onClick={resetPreferences}
          className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
        >
          Reset to Defaults
        </button>
        <button 
          onClick={savePreferences}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          Save Preferences
        </button>
      </div>

      {/* Info Box */}
      <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-4">
        <h3 className="font-semibold text-green-300 mb-2">💾 Local Storage</h3>
        <p className="text-sm text-gray-400">
          Your settings are saved locally in your browser. They'll persist even after closing the tab!
        </p>
        <p className="text-sm text-gray-400 mt-2">
          <strong>Coming Soon:</strong> Login system to sync preferences across devices.
        </p>
      </div>
    </div>
  )
}

function SubjectChoice({ label, value, options, onChange, color }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const colorClasses = {
    blue: 'border-blue-500 bg-blue-900/20',
    orange: 'border-orange-500 bg-orange-900/20',
    green: 'border-green-500 bg-green-900/20',
    purple: 'border-purple-500 bg-purple-900/20',
  }

  const buttonColors = {
    blue: 'bg-blue-600 hover:bg-blue-700',
    orange: 'bg-orange-600 hover:bg-orange-700',
    green: 'bg-green-600 hover:bg-green-700',
    purple: 'bg-purple-600 hover:bg-purple-700',
  }

  return (
    <div className={`border-l-4 ${colorClasses[color]} rounded-lg p-4`}>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-gray-300">
          {label}
        </label>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          {isExpanded ? '▲' : '▼'}
        </button>
      </div>
      
      <div className="mb-3">
        <div className={`inline-block px-3 py-1 ${value ? buttonColors[color] : 'bg-gray-600'} text-white text-sm rounded-full`}>
          {value || 'Not Selected'}
        </div>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-3">
          {options.map(option => (
            <button
              key={option}
              onClick={() => {
                onChange(option)
                setIsExpanded(false)
              }}
              className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                value === option
                  ? `${buttonColors[color]} text-white`
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ToggleItem({ label, description, enabled, onToggle }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors">
      <div className="flex-1">
        <h3 className="font-medium text-white">{label}</h3>
        {description && (
          <p className="text-sm text-gray-400 mt-1">{description}</p>
        )}
      </div>
      <button
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-800 ${
          enabled ? 'bg-green-600' : 'bg-gray-600'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )
}

export default Settings
