import { Flame, Trophy, TrendingUp, CalendarDays } from 'lucide-react'

export default function ProgressTab({ data }) {
  if (!data.isActive) {
    return (
      <div className="flex-col gap-6 justify-center items-center h-full text-center">
        <h1 className="text-3xl font-bold mb-2">Progress</h1>
        <p className="text-text-secondary">Start the challenge from Settings to view progress.</p>
      </div>
    )
  }

  // Calculate days passed and remaining
  const start = new Date(data.startDate)
  const today = new Date()
  const diffTime = Math.abs(today - start)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const daysPassed = Math.min(diffDays, 301)
  const daysRemaining = 301 - daysPassed
  const overallProgress = (daysPassed / 301) * 100

  // Calculate streak
  let currentStreak = 0
  let tempDate = new Date()
  while (true) {
    const dateStr = tempDate.toISOString().split('T')[0]
    const logs = data.progressLogs?.[dateStr]
    if (logs && Object.values(logs).some(v => v === true)) {
      currentStreak++
      tempDate.setDate(tempDate.getDate() - 1)
    } else {
      // If today is empty, check yesterday before breaking streak
      if (currentStreak === 0 && dateStr === new Date().toISOString().split('T')[0]) {
        tempDate.setDate(tempDate.getDate() - 1)
        continue
      }
      break
    }
  }

  // Calculate earnings
  const totalEarnings = data.totalEarnings || 0
  const earnedSoFar = data.totalEarnedAmount || 0

  // Calculate individual task progress
  const taskProgress = data.tasks.map(task => {
    let completedCount = 0
    Object.values(data.progressLogs || {}).forEach(dayLogs => {
      if (dayLogs[task.id]) completedCount++
    })
    const progressPercent = daysPassed > 0 ? (completedCount / daysPassed) * 100 : 0
    const cat = data.categories?.find(c => c.id === task.categoryId)
    return {
      ...task,
      categoryName: cat?.name || 'Uncategorized',
      completedCount,
      progressPercent
    }
  })

  // Group task progress by category for better organization
  const groupedTasks = taskProgress.reduce((acc, task) => {
    if (!acc[task.categoryName]) {
      acc[task.categoryName] = []
    }
    acc[task.categoryName].push(task)
    return acc
  }, {})

  return (
    <div className="flex-col gap-8 pb-10">
      <div>
        <h1 className="text-3xl font-bold mb-1">Dashboard</h1>
        <p className="text-text-secondary text-sm">Track your 301-day journey</p>
      </div>

      {/* Main Progress */}
      <div className="card">
        <div className="flex justify-between items-center mb-5">
          <span className="text-sm font-semibold text-accent uppercase tracking-widest">Overall Progress</span>
          <span className="font-extrabold text-2xl">{Math.round(overallProgress)}%</span>
        </div>
        <div className="progress-container mb-5 bg-bg-primary shadow-inner" style={{ height: '1rem', borderRadius: '999px' }}>
          <div className="progress-fill shadow-md" style={{ width: `${overallProgress}%`, borderRadius: '999px' }}></div>
        </div>
        <div className="flex justify-between text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-text-primary"><CalendarDays size={18} className="text-accent"/> {daysPassed} Days In</span>
          <span className="font-medium text-text-secondary">{daysRemaining} Days Left</span>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="flex gap-4">
        <div className="stat-card flex-1 py-6 shadow-sm bg-bg-secondary border border-border-color rounded-xl flex-col items-center justify-center">
          <Flame className="text-danger mb-3 drop-shadow-md" size={40} />
          <span className="text-4xl font-black text-text-primary mb-1">{currentStreak}</span>
          <span className="text-xs font-medium text-text-secondary uppercase tracking-wide">Day Streak</span>
        </div>
        <div className="stat-card flex-1 py-6 shadow-sm bg-bg-secondary border border-border-color rounded-xl flex-col items-center justify-center">
          <Trophy className="text-accent mb-3 drop-shadow-md" size={40} />
          <span className="text-4xl font-black text-text-primary mb-1">₹{Math.round(earnedSoFar)}</span>
          <span className="text-xs font-medium text-text-secondary uppercase tracking-wide">of ₹{totalEarnings}</span>
        </div>
      </div>

      {/* Earnings Bar */}
      {totalEarnings > 0 && (
        <div className="flex-col gap-4 bg-bg-secondary p-5 rounded-xl border border-border-color shadow-sm mt-2">
          <div className="flex justify-between items-center text-sm">
            <span className="font-bold text-text-primary tracking-wide">Earnings Progress</span>
            <span className="font-extrabold text-success text-base">{((earnedSoFar / totalEarnings) * 100).toFixed(1)}%</span>
          </div>
          <div className="progress-container shadow-inner bg-bg-primary" style={{ height: '0.75rem', borderRadius: '999px' }}>
            <div className="progress-fill shadow-sm" style={{ width: `${(earnedSoFar / totalEarnings) * 100}%`, background: 'var(--success)', borderRadius: '999px' }}></div>
          </div>
        </div>
      )}

      {/* Advanced Task Performance */}
      <div className="mt-4">
        <div className="flex justify-between items-end border-b border-border-color pb-3 mb-6">
          <h2 className="text-2xl font-black flex items-center gap-2 text-text-primary">
            <TrendingUp size={28} className="text-accent"/> Performance
          </h2>
        </div>
        
        <div className="flex-col gap-8">
          {Object.entries(groupedTasks).map(([categoryName, tasks]) => (
            <div key={categoryName} className="flex-col gap-4">
              <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest pl-1">{categoryName}</h3>
              <div className="flex-col gap-3">
                {tasks.map(task => (
                  <div key={task.id} className="relative bg-bg-secondary p-4 rounded-xl border border-border-color shadow-sm transition-all hover:border-accent-primary hover:shadow-md group overflow-hidden">
                    {/* Background subtle gradient for high performers */}
                    {task.progressPercent >= 80 && (
                      <div className="absolute inset-0 bg-gradient-to-r from-success to-transparent opacity-5 rounded-xl"></div>
                    )}
                    
                    <div className="flex justify-between items-start mb-3 relative z-10">
                      <div className="flex-col gap-1">
                        <span className="font-bold text-lg text-text-primary group-hover:text-accent transition-colors">{task.name}</span>
                        <span className="text-xs font-medium text-text-secondary">
                          {task.completedCount} out of {daysPassed} days
                        </span>
                      </div>
                      <div className="flex-col items-end">
                        <span className={`text-2xl font-black ${task.progressPercent >= 80 ? 'text-success' : task.progressPercent >= 50 ? 'text-accent' : 'text-danger'}`}>
                          {Math.round(task.progressPercent)}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="progress-container bg-bg-primary shadow-inner" style={{ height: '0.5rem', borderRadius: '999px' }}>
                      <div className="progress-fill shadow-sm" style={{ 
                        width: `${task.progressPercent}%`, 
                        background: task.progressPercent >= 80 ? 'var(--success)' : task.progressPercent >= 50 ? 'var(--accent-gradient)' : 'var(--danger)', 
                        borderRadius: '999px' 
                      }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          {taskProgress.length === 0 && (
            <div className="text-center p-10 border-2 border-dashed border-border-color rounded-xl flex-col items-center justify-center bg-bg-secondary opacity-80">
              <TrendingUp size={40} className="text-text-secondary mb-3" />
              <p className="text-base font-semibold text-text-primary mb-1">No tasks to track yet</p>
              <p className="text-sm text-text-secondary">Add tasks in settings to see your performance here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
