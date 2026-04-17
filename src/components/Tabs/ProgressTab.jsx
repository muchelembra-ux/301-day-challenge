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
    return {
      ...task,
      completedCount,
      progressPercent
    }
  })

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

      {/* Individual Task Progress */}
      <div className="mt-2">
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2 border-b border-border-color pb-3">
          <TrendingUp size={24} className="text-accent"/> Task Performance
        </h2>
        <div className="flex-col gap-4">
          {taskProgress.map(task => (
            <div key={task.id} className="flex-col bg-bg-secondary p-5 rounded-xl border border-border-color shadow-sm transition-all hover:border-accent-primary">
              <div className="flex justify-between items-center mb-4">
                <span className="font-semibold text-lg text-text-primary">{task.name}</span>
                <span className="text-base font-black text-accent">{Math.round(task.progressPercent)}%</span>
              </div>
              <div className="progress-container bg-bg-primary shadow-inner" style={{ height: '0.6rem', borderRadius: '999px' }}>
                <div className="progress-fill" style={{ width: `${task.progressPercent}%`, opacity: 0.9, borderRadius: '999px' }}></div>
              </div>
            </div>
          ))}
          {taskProgress.length === 0 && (
            <div className="text-center p-8 border border-dashed border-border-color rounded-xl">
              <p className="text-sm font-medium text-text-secondary">No tasks to track yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
