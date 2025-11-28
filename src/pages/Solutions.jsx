import { useState } from 'react'
import solutionsData from '../data/solutions.json'

function Solutions() {
  const [selectedSubject, setSelectedSubject] = useState('all')
  const subjects = ['all', 'Math', 'Science', 'English', 'History', 'Geography']

  const filteredSolutions = solutionsData.filter(
    s => selectedSubject === 'all' || s.subject === selectedSubject
  )

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Assignment Solutions</h1>
        <p className="text-gray-400">Access solutions for completed assignments</p>
      </div>

      {/* Subject Filter */}
      <div className="flex flex-wrap gap-2">
        {subjects.map(subject => (
          <button
            key={subject}
            onClick={() => setSelectedSubject(subject)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              selectedSubject === subject
                ? 'bg-green-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {subject}
          </button>
        ))}
      </div>

      {/* Solutions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSolutions.map(solution => (
          <SolutionCard key={solution.id} solution={solution} />
        ))}
      </div>

      {filteredSolutions.length === 0 && (
        <div className="text-center py-12 bg-gray-800 rounded-lg">
          <p className="text-gray-400">No solutions available for this subject yet.</p>
        </div>
      )}
    </div>
  )
}

function SolutionCard({ solution }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-750 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-1">{solution.title}</h3>
          <div className="flex items-center space-x-3 text-sm text-gray-400">
            <span>{solution.subject}</span>
            <span>•</span>
            <span>{solution.completedDate}</span>
          </div>
        </div>
        <span className="px-3 py-1 bg-green-900/50 text-green-300 text-xs rounded-full">
          ✓ Complete
        </span>
      </div>

      <p className="text-gray-300 text-sm mb-4">{solution.description}</p>

      {/* Contributors */}
      {solution.contributors && solution.contributors.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">Contributors:</p>
          <div className="flex flex-wrap gap-2">
            {solution.contributors.map((name, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Solution Content */}
      {solution.content && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full text-left px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors flex items-center justify-between"
          >
            <span>{expanded ? 'Hide' : 'View'} Solution</span>
            <span>{expanded ? '▲' : '▼'}</span>
          </button>
          
          {expanded && (
            <div className="mt-3 p-4 bg-gray-700/50 rounded-lg">
              <div className="prose prose-invert prose-sm max-w-none">
                {solution.content.split('\n').map((line, i) => (
                  <p key={i} className="text-gray-300 mb-2">{line}</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Download Link */}
      {solution.fileUrl && (
        <a
          href={solution.fileUrl}
          className="mt-4 inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors"
          download
        >
          📥 Download Solution
        </a>
      )}
    </div>
  )
}

export default Solutions
