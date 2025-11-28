// Utility functions for managing user preferences

export const DEFAULT_PREFERENCES = {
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

// Stream is locked per class
export const CLASS_STREAMS = {
  '10A': 'Science',
  '10B': 'Science',
  '10C': 'Commerce',
  '10D': 'Arts'
}

// Get preferences from localStorage
export const getPreferences = () => {
  try {
    const saved = localStorage.getItem('year10supreme_preferences')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('Error loading preferences:', error)
  }
  return DEFAULT_PREFERENCES
}

// Save preferences to localStorage
export const savePreferences = (preferences) => {
  try {
    localStorage.setItem('year10supreme_preferences', JSON.stringify(preferences))
    return true
  } catch (error) {
    console.error('Error saving preferences:', error)
    return false
  }
}

// Get user's selected class
export const getUserClass = () => {
  const prefs = getPreferences()
  return prefs.course.class
}

// Get user's stream based on their class
export const getUserStream = () => {
  const userClass = getUserClass()
  return CLASS_STREAMS[userClass]
}

// Get user's subject choices
export const getUserSubjects = () => {
  const prefs = getPreferences()
  return prefs.subjects
}

// Check if user can view other classes
export const canViewOtherClasses = () => {
  const prefs = getPreferences()
  return prefs.course.viewOtherClasses
}

// Get display preferences
export const getDisplayPreferences = () => {
  const prefs = getPreferences()
  return prefs.display
}
