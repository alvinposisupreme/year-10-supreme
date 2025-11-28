import { useState, useEffect } from 'react'
import assignmentsData from '../data/assignments.json'
import { getUserClass } from '../utils/preferences'

function Assignments() {
  const [assignments, setAssignments] = useState([])
  const [sortBy, setSortBy] = useState('dueDate')
  const [userClass, setUserClass] = useState(null)
  const [showSuggestModal, setShowSuggestModal] = useState(false)
  const [notifications, setNotifications] = useState([])
  
  // Multi-select filters
  const [urgentFilter, setUrgentFilter] = useState(false)
  const [progressFilters, setProgressFilters] = useState({
    notStarted: false,
    inProgress: false,
    completed: false,
    submitted: false
  })
  const [subjectFilters, setSubjectFilters] = useState({
    // Normal Classes
    english: false,
    math: false,
    // Elective Classes
    geography: false,
    literature: false,
    french: false,
    yoruba: false,
    igbo: false,
    // Extra Math
    furtherMath: false,
    // Vocational
    technicalDrawing: false,
    homeEconomics: false,
    art: false,
    music: false,
    agriculture: false,
    // Trade
    dataProcessing: false,
    basicElectricity: false,
    woodwork: false,
    metalwork: false,
    electronics: false
  })

  useEffect(() => {
    const cls = getUserClass()
    setUserClass(cls)
    
    // Load assignments from localStorage or use default data
    const savedAssignments = localStorage.getItem('assignments_data')
    if (savedAssignments) {
      setAssignments(JSON.parse(savedAssignments))
    } else {
      setAssignments(assignmentsData)
      localStorage.setItem('assignments_data', JSON.stringify(assignmentsData))
    }

    // Check for due date notifications
    checkNotifications()
  }, [])

  useEffect(() => {
    // Save assignments whenever they change
    if (assignments.length > 0) {
      localStorage.setItem('assignments_data', JSON.stringify(assignments))
    }
  }, [assignments])

  const checkNotifications = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const savedAssignments = localStorage.getItem('assignments_data')
    const assignmentsList = savedAssignments ? JSON.parse(savedAssignments) : assignmentsData
    
    const newNotifications = []
    
    assignmentsList.forEach(assignment => {
      if (assignment.status === 'completed') return
      
      const dueDate = new Date(assignment.dueDate)
      dueDate.setHours(0, 0, 0, 0)
      const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))
      
      if (daysLeft === 1) {
        newNotifications.push({
          id: assignment.id,
          title: assignment.title,
          message: 'Due tomorrow!',
          type: 'warning'
        })
      } else if (daysLeft === 0) {
        newNotifications.push({
          id: assignment.id,
          title: assignment.title,
          message: 'Due today!',
          type: 'urgent'
        })
      } else if (daysLeft < 0) {
        newNotifications.push({
          id: assignment.id,
          title: assignment.title,
          message: `Overdue by ${Math.abs(daysLeft)} day${Math.abs(daysLeft) > 1 ? 's' : ''}!`,
          type: 'danger'
        })
      }
    })
    
    setNotifications(newNotifications)
  }

  const handleVote = (assignmentId, volunteer) => {
    setAssignments(prev => prev.map(a => {
      if (a.id === assignmentId) {
        const votes = a.votes || {}
        const currentVote = votes[volunteer] || 0
        return {
          ...a,
          votes: { ...votes, [volunteer]: currentVote + 1 }
        }
      }
      return a
    }))
  }

  const handleVolunteer = (assignmentId, volunteerName) => {
    if (!volunteerName.trim()) return
    
    setAssignments(prev => prev.map(a => {
      if (a.id === assignmentId) {
        const volunteers = a.volunteers || []
        if (!volunteers.includes(volunteerName)) {
          const votes = a.votes || {}
          return {
            ...a,
            volunteers: [...volunteers, volunteerName],
            votes: { ...votes, [volunteerName]: 0 },
            needsHelp: true
          }
        }
      }
      return a
    }))
  }

  const handleStatusChange = (assignmentId, newStatus) => {
    setAssignments(prev => prev.map(a => {
      if (a.id === assignmentId) {
        return { ...a, status: newStatus }
      }
      return a
    }))
    checkNotifications()
  }

  const handleAddNote = (assignmentId, note) => {
    if (!note.trim()) return
    
    setAssignments(prev => prev.map(a => {
      if (a.id === assignmentId) {
        const notes = a.notes || []
        return {
          ...a,
          notes: [...notes, {
            text: note,
            timestamp: new Date().toISOString()
          }]
        }
      }
      return a
    }))
  }

  const handleSuggestAssignment = (newAssignment) => {
    const assignment = {
      ...newAssignment,
      id: Date.now(),
      status: 'pending',
      votes: {},
      volunteers: [],
      notes: [],
      suggested: true,
      suggestedBy: 'You'
    }
    
    setAssignments(prev => [...prev, assignment])
    setShowSuggestModal(false)
  }

  const toggleProgressFilter = (filterName) => {
    setProgressFilters(prev => ({
      ...prev,
      [filterName]: !prev[filterName]
    }))
  }

  const toggleSubjectFilter = (filterName) => {
    setSubjectFilters(prev => ({
      ...prev,
      [filterName]: !prev[filterName]
    }))
  }

  const hasActiveFilters = () => {
    return urgentFilter || 
           Object.values(progressFilters).some(v => v) || 
           Object.values(subjectFilters).some(v => v)
  }

  const clearAllFilters = () => {
    setUrgentFilter(false)
    setProgressFilters({
      notStarted: false,
      inProgress: false,
      completed: false,
      submitted: false
    })
    setSubjectFilters({
      english: false,
      math: false,
      geography: false,
      literature: false,
      french: false,
      yoruba: false,
      igbo: false,
      furtherMath: false,
      technicalDrawing: false,
      homeEconomics: false,
      art: false,
      music: false,
      agriculture: false,
      dataProcessing: false,
      basicElectricity: false,
      woodwork: false,
      metalwork: false,
      electronics: false
    })
  }

  // Calculate stats
  const totalAssignments = assignments.filter(a => a.status !== 'completed').length
  const urgentAssignments = assignments.filter(a => {
    if (a.status === 'completed') return false
    const daysLeft = Math.ceil((new Date(a.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
    return daysLeft <= 2 && daysLeft >= 0
  }).length
  const optionalAssignments = assignments.filter(a => a.optional && a.status !== 'completed').length

  const filteredAssignments = assignments.filter(a => {
    // If no filters active, show all non-completed/submitted
    if (!hasActiveFilters()) {
      return a.status !== 'completed' && a.status !== 'submitted'
    }

    let matchesFilter = false

    // Urgent filter
    if (urgentFilter) {
      const daysLeft = Math.ceil((new Date(a.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
      if (daysLeft <= 2 && daysLeft >= 0 && a.status !== 'completed' && a.status !== 'submitted') {
        matchesFilter = true
      }
    }

    // Progress filters
    if (progressFilters.notStarted && (a.status === 'pending' || !a.status)) {
      matchesFilter = true
    }
    if (progressFilters.inProgress && a.status === 'in-progress') {
      matchesFilter = true
    }
    if (progressFilters.completed && a.status === 'completed') {
      matchesFilter = true
    }
    if (progressFilters.submitted && a.status === 'submitted') {
      matchesFilter = true
    }

    // Subject filters - map filter keys to subject values
    const subjectMap = {
      english: 'english',
      math: 'math',
      geography: 'geography',
      literature: 'literature',
      french: 'french',
      yoruba: 'yoruba',
      igbo: 'igbo',
      furtherMath: 'furthermath',
      technicalDrawing: 'technicaldrawing',
      homeEconomics: 'homeeconomics',
      art: 'art',
      music: 'music',
      agriculture: 'agriculture',
      dataProcessing: 'dataprocessing',
      basicElectricity: 'basicelectricity',
      woodwork: 'woodwork',
      metalwork: 'metalwork',
      electronics: 'electronics'
    }

    for (const [filterKey, subjectValue] of Object.entries(subjectMap)) {
      if (subjectFilters[filterKey] && a.subject.toLowerCase().replace(/\s+/g, '') === subjectValue) {
        matchesFilter = true
      }
    }

    return matchesFilter
  }).sort((a, b) => {
    if (sortBy === 'dueDate') {
      return new Date(a.dueDate) - new Date(b.dueDate)
    } else if (sortBy === 'urgent') {
      const aDays = Math.ceil((new Date(a.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
      const bDays = Math.ceil((new Date(b.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
      return aDays - bDays
    }
    return 0
  })

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="space-y-2">
          {notifications.map(notif => (
            <div
              key={notif.id}
              className={`rounded-lg p-3 flex items-center justify-between ${
                notif.type === 'danger' ? 'bg-red-900/30 border border-red-700' :
                notif.type === 'urgent' ? 'bg-orange-900/30 border border-orange-700' :
                'bg-yellow-900/30 border border-yellow-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">
                  {notif.type === 'danger' ? '🚨' : notif.type === 'urgent' ? '⏰' : '⚠️'}
                </span>
                <div>
                  <p className="font-semibold text-sm">{notif.title}</p>
                  <p className="text-xs text-gray-300">{notif.message}</p>
                </div>
              </div>
              <button
                onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Assignments</h1>
          <p className="text-sm sm:text-base text-gray-400">
            {userClass ? `Year ${userClass}` : 'Year 10'} - Track work and vote democratically
          </p>
        </div>
        <button
          onClick={() => setShowSuggestModal(true)}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
        >
          <span>+</span>
          <span className="hidden sm:inline">Suggest Assignment</span>
          <span className="sm:hidden">Suggest</span>
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <QuickStat label="Active" value={totalAssignments} icon="📚" />
        <QuickStat label="Urgent" value={urgentAssignments} icon="⚠️" color="red" />
      </div>

      {/* Filters and Sort */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <FilterButton active={filter === 'all'} onClick={() => setFilter('all')}>
            All
          </FilterButton>
          <FilterButton active={filter === 'urgent'} onClick={() => setFilter('urgent')}>
            ⚠️ Urgent
          </FilterButton>
          <FilterButton active={filter === 'inProgress'} onClick={() => setFilter('inProgress')}>
            🚀 In Progress
          </FilterButton>
          <FilterButton active={filter === 'needsHelp'} onClick={() => setFilter('needsHelp')}>
            🗳️ Needs Votes
          </FilterButton>
          <FilterButton active={filter === 'completed'} onClick={() => setFilter('completed')}>
            ✅ Completed
          </FilterButton>
          <FilterButton active={filter === 'submitted'} onClick={() => setFilter('submitted')}>
            📤 Submitted
          </FilterButton>
          <FilterButton active={filter === 'optional'} onClick={() => setFilter('optional')}>
            Optional
          </FilterButton>
          <FilterButton active={filter === 'math'} onClick={() => setFilter('math')}>
            Math
          </FilterButton>
          <FilterButton active={filter === 'science'} onClick={() => setFilter('science')}>
            Science
          </FilterButton>
          <FilterButton active={filter === 'english'} onClick={() => setFilter('english')}>
            English
          </FilterButton>
          <FilterButton active={filter === 'economics'} onClick={() => setFilter('economics')}>
            Economics
          </FilterButton>
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm border border-gray-700 focus:outline-none focus:border-green-500"
        >
          <option value="dueDate">Sort by Due Date</option>
          <option value="urgent">Sort by Urgency</option>
        </select>
      </div>

      {/* Assignments List */}
      {filteredAssignments.length > 0 ? (
        <div className="space-y-4">
          {filteredAssignments.map(assignment => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              onVote={handleVote}
              onStatusChange={handleStatusChange}
              onAddNote={handleAddNote}
              onVolunteer={handleVolunteer}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-800 rounded-lg">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-xl text-gray-400 mb-2">No assignments found</p>
          <p className="text-sm text-gray-500">Try a different filter or check back later</p>
        </div>
      )}

      {/* Suggest Assignment Modal */}
      {showSuggestModal && (
        <SuggestAssignmentModal
          onClose={() => setShowSuggestModal(false)}
          onSubmit={handleSuggestAssignment}
        />
      )}
    </div>
  )
}

function FilterButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
        active
          ? 'bg-green-600 text-white'
          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
      }`}
    >
      {children}
    </button>
  )
}

function AssignmentCard({ assignment, onVote, onStatusChange, onAddNote, onVolunteer }) {
  const [expanded, setExpanded] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const [newNote, setNewNote] = useState('')
  const [showVolunteerInput, setShowVolunteerInput] = useState(false)
  const [volunteerName, setVolunteerName] = useState('')
  
  const daysUntilDue = Math.ceil((new Date(assignment.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
  const isUrgent = daysUntilDue <= 2 && daysUntilDue >= 0
  const isPastDue = daysUntilDue < 0
  const isDueToday = daysUntilDue === 0
  const isDueTomorrow = daysUntilDue === 1

  // Get top voted volunteer
  const topVolunteer = assignment.volunteers && assignment.votes ? 
    Object.entries(assignment.votes).sort((a, b) => b[1] - a[1])[0] : null

  const handleAddNote = () => {
    if (newNote.trim()) {
      onAddNote(assignment.id, newNote)
      setNewNote('')
    }
  }

  const handleVolunteerSubmit = () => {
    if (volunteerName.trim()) {
      onVolunteer(assignment.id, volunteerName)
      setVolunteerName('')
      setShowVolunteerInput(false)
    }
  }

  const getStatusColor = () => {
    if (assignment.status === 'completed') return 'border-blue-500'
    if (assignment.status === 'in-progress') return 'border-yellow-500'
    if (isPastDue) return 'border-red-600'
    if (isUrgent) return 'border-orange-500'
    return 'border-green-500'
  }

  const getStatusBadge = () => {
    if (assignment.status === 'submitted') {
      return <span className="px-2 py-1 bg-green-900/50 text-green-300 text-xs rounded-full">📤 Submitted</span>
    }
    if (assignment.status === 'completed') {
      return <span className="px-2 py-1 bg-blue-900/50 text-blue-300 text-xs rounded-full">✅ Completed</span>
    }
    if (assignment.status === 'in-progress') {
      return <span className="px-2 py-1 bg-yellow-900/50 text-yellow-300 text-xs rounded-full">🚀 In Progress</span>
    }
    return null
  }

  return (
    <div className={`bg-gray-800 rounded-lg p-4 sm:p-6 hover:bg-gray-750 transition-all duration-200 border-l-4 ${getStatusColor()}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <h3 className="text-lg sm:text-xl font-semibold">{assignment.title}</h3>
            {assignment.suggested && (
              <span className="px-2 py-1 bg-green-900/50 text-green-300 text-xs rounded-full">
                📝 Suggested
              </span>
            )}
            {assignment.optional && (
              <span className="px-2 py-1 bg-purple-900/50 text-purple-300 text-xs rounded-full">
                Optional
              </span>
            )}
            {getStatusBadge()}
            {isPastDue && assignment.status !== 'completed' && (
              <span className="px-2 py-1 bg-red-900/50 text-red-300 text-xs rounded-full animate-pulse">
                Overdue
              </span>
            )}
            {isDueToday && assignment.status !== 'completed' && (
              <span className="px-2 py-1 bg-orange-900/50 text-orange-300 text-xs rounded-full animate-pulse">
                Due Today!
              </span>
            )}
            {isDueTomorrow && assignment.status !== 'completed' && (
              <span className="px-2 py-1 bg-yellow-900/50 text-yellow-300 text-xs rounded-full">
                Due Tomorrow
              </span>
            )}
            {isUrgent && !isDueToday && !isDueTomorrow && assignment.status !== 'completed' && (
              <span className="px-2 py-1 bg-orange-900/50 text-orange-300 text-xs rounded-full">
                Urgent
              </span>
            )}
          </div>
          <div className="flex items-center flex-wrap gap-3 text-xs sm:text-sm text-gray-400">
            <span className="capitalize">{assignment.subject}</span>
            <span>•</span>
            <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
            <span>•</span>
            <span className={
              isPastDue ? 'text-red-400 font-medium' :
              isUrgent ? 'text-orange-400 font-medium' : 
              ''
            }>
              {isPastDue ? `${Math.abs(daysUntilDue)} days overdue` : 
               isDueToday ? 'Due today' :
               `${daysUntilDue} days left`}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mb-4">
        <p className={`text-gray-300 text-sm sm:text-base ${expanded ? '' : 'line-clamp-2'}`}>
          {assignment.description}
        </p>
        {assignment.description.length > 100 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-green-400 text-sm mt-1 hover:text-green-300"
          >
            {expanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>
      {/* Status Control */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => onStatusChange(assignment.id, 'pending')}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
            assignment.status === 'pending' || !assignment.status
              ? 'bg-gray-600 text-white'
              : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
          }`}
        >
          📋 Not Started
        </button>
        <button
          onClick={() => onStatusChange(assignment.id, 'in-progress')}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
            assignment.status === 'in-progress'
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
          }`}
        >
          🚀 In Progress
        </button>
        <button
          onClick={() => onStatusChange(assignment.id, 'completed')}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
            assignment.status === 'completed'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
          }`}
        >
          ✅ Completed
        </button>
        <button
          onClick={() => onStatusChange(assignment.id, 'submitted')}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
            assignment.status === 'submitted'
              ? 'bg-green-600 text-white'
              : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
          }`}
        >
          📤 Submitted
        </button>
      </div>

      {/* Notes Section */}
      {assignment.status !== 'completed' && assignment.status !== 'submitted' && (
        <div className="mb-4">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="text-sm text-green-400 hover:text-green-300 flex items-center space-x-1"
          >
            <span>{showNotes ? '▼' : '▶'}</span>
            <span>Notes ({assignment.notes?.length || 0})</span>
          </button>
          
          {showNotes && (
            <div className="mt-2 space-y-2">
              {assignment.notes?.map((note, index) => (
                <div key={index} className="bg-gray-700/50 rounded p-2 text-sm">
                  <p className="text-gray-300">{note.text}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(note.timestamp).toLocaleString()}
                  </p>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddNote()}
                  placeholder="Add a note..."
                  className="flex-1 px-3 py-2 bg-gray-700 text-white rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  onClick={handleAddNote}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {/* Voting Section */}
      {assignment.status !== 'completed' && assignment.status !== 'submitted' && (
        <div className="bg-gray-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-sm text-gray-300">
              🗳️ Vote for helper
            </h4>
            {topVolunteer && (
              <span className="text-xs text-green-400">
                👑 {topVolunteer[0]} leading ({topVolunteer[1]} votes)
              </span>
            )}
          </div>

          {assignment.volunteers && assignment.volunteers.length > 0 ? (
            <div className="flex flex-wrap gap-2 mb-3">
              {assignment.volunteers.map(volunteer => (
                <VoteButton
                  key={volunteer}
                  volunteer={volunteer}
                  votes={assignment.votes?.[volunteer] || 0}
                  isLeading={topVolunteer && topVolunteer[0] === volunteer}
                  onClick={() => onVote(assignment.id, volunteer)}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 mb-3">No volunteers yet. Be the first!</p>
          )}

          {/* I'll Help Button */}
          {!showVolunteerInput ? (
            <button
              onClick={() => setShowVolunteerInput(true)}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors w-full sm:w-auto"
            >
              🙋 I'll Help with This
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={volunteerName}
                onChange={(e) => setVolunteerName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleVolunteerSubmit()}
                placeholder="Enter your name..."
                className="flex-1 px-3 py-2 bg-gray-800 text-white rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                autoFocus
              />
              <button
                onClick={handleVolunteerSubmit}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setShowVolunteerInput(false)
                  setVolunteerName('')
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          <p className="text-xs text-gray-500 mt-3">
            💡 Vote for who should help. Most votes = community choice!
          </p>
        </div>
      )}
    </div>
  )
}

function VoteButton({ volunteer, votes, isLeading, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 sm:px-4 py-2 rounded-lg transition-all flex items-center space-x-2 text-xs sm:text-sm ${
        isLeading 
          ? 'bg-green-600 text-white hover:bg-green-700 scale-105'
          : 'bg-gray-800 hover:bg-green-600 text-gray-300 hover:text-white'
      }`}
    >
      <span>{volunteer}</span>
      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
        isLeading ? 'bg-green-700' : 'bg-gray-700'
      }`}>
        {votes}
      </span>
    </button>
  )
}

function QuickStat({ label, value, icon, color = 'gray' }) {
  const colors = {
    gray: 'bg-gray-800 border-gray-700',
    red: 'bg-red-900/30 border-red-700',
    purple: 'bg-purple-900/30 border-purple-700'
  }

  return (
    <div className={`${colors[color]} border rounded-lg p-4 text-center`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-gray-400">{label}</div>
    </div>
  )
}

function SuggestAssignmentModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    title: '',
    subject: 'math',
    description: '',
    dueDate: '',
    optional: false,
    needsHelp: false
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.title && formData.dueDate && formData.description) {
      onSubmit(formData)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Suggest Assignment</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title *</label>
            <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-3 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="e.g., Math Chapter 5 Homework" required />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Subject *</label>
            <select value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} className="w-full px-3 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-green-500">
              <option value="math">Mathematics</option>
              <option value="science">Science</option>
              <option value="english">English</option>
              <option value="economics">Economics</option>
              <option value="physics">Physics</option>
              <option value="chemistry">Chemistry</option>
              <option value="biology">Biology</option>
              <option value="geography">Geography</option>
              <option value="literature">Literature</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description *</label>
            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-green-500 h-24 resize-none" placeholder="Describe the assignment..." required />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Due Date *</label>
            <input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} className="w-full px-3 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-green-500" required />
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={formData.optional} onChange={(e) => setFormData({ ...formData, optional: e.target.checked })} className="w-4 h-4 text-green-600 bg-gray-700 border-gray-600 rounded focus:ring-green-500" />
              <span className="text-sm">This is an optional assignment</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={formData.needsHelp} onChange={(e) => setFormData({ ...formData, needsHelp: e.target.checked })} className="w-4 h-4 text-green-600 bg-gray-700 border-gray-600 rounded focus:ring-green-500" />
              <span className="text-sm">This assignment needs help (enable voting)</span>
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors font-medium">Suggest Assignment</button>
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Assignments
