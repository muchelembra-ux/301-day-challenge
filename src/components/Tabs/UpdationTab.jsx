import { useState, useEffect } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase'
import { Check } from 'lucide-react'

export default function UpdationTab({ data, docId }) {
  const [currentDate, setCurrentDate] = useState('')
  const [depositAmount, setDepositAmount] = useState('')

  useEffect(() => {
    // Set current date string YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0]
    setCurrentDate(today)
    if (data?.progressLogs?.[today]?.deposit !== undefined) {
      setDepositAmount(data.progressLogs[today].deposit)
    }
  }, [data])

  const handleUpdateDeposit = async () => {
    if (!currentDate || !data.isActive) return

    const currentLogs = data.progressLogs || {}
    const dayLogs = currentLogs[currentDate] || {}
    
    // Calculate difference to update the totalEarnedAmount automatically
    const oldDeposit = dayLogs.deposit || 0
    const newDeposit = Number(depositAmount)
    const difference = newDeposit - oldDeposit

    const newLogs = {
      ...currentLogs,
      [currentDate]: {
        ...dayLogs,
        deposit: newDeposit
      }
    }

    const currentTotal = data.totalEarnedAmount || 0

    await updateDoc(doc(db, 'challenges', docId), {
      progressLogs: newLogs,
      totalEarnedAmount: currentTotal + difference
    })
  }

  const handleToggleTask = async (taskId) => {
    if (!currentDate || !data.isActive) return

    const currentLogs = data.progressLogs || {}
    const dayLogs = currentLogs[currentDate] || {}
    const isCompleted = dayLogs[taskId] || false

    const newLogs = {
      ...currentLogs,
      [currentDate]: {
        ...dayLogs,
        [taskId]: !isCompleted
      }
    }

    await updateDoc(doc(db, 'challenges', docId), {
      progressLogs: newLogs
    })
  }

  if (!data.isActive) {
    return (
      <div className="flex-col gap-6 justify-center items-center h-full text-center">
        <h1 className="text-3xl font-bold mb-2">Updations</h1>
        <p className="text-text-secondary">Start the challenge from Settings to update daily progress.</p>
      </div>
    )
  }

  const dayLogs = data.progressLogs?.[currentDate] || {}

  // Group tasks by category
  const tasksByCategory = data.categories.map(cat => {
    return {
      ...cat,
      tasks: data.tasks.filter(t => t.categoryId === cat.id)
    }
  }).filter(cat => cat.tasks.length > 0)

  return (
    <div className="flex-col gap-6">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Today</h1>
          <p className="text-text-secondary">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      <div className="card mb-2">
        <h2 className="text-lg font-semibold mb-3">Daily Deposit (₹)</h2>
        <div className="flex gap-2">
          <input 
            type="number" 
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            placeholder="Amount deposited today"
          />
          <button className="btn btn-primary" onClick={handleUpdateDeposit}>
            Save
          </button>
        </div>
        <p className="text-xs text-text-secondary mt-2">Saving will add to your Total Earned amount.</p>
      </div>

      {tasksByCategory.length === 0 ? (
        <p className="text-center text-text-secondary mt-10">No tasks configured. Add them in Settings.</p>
      ) : (
        <div className="flex-col gap-6">
          {tasksByCategory.map(cat => (
            <div key={cat.id}>
              <h2 className="text-lg font-semibold mb-3 text-accent">{cat.name}</h2>
              <div className="flex-col">
                {cat.tasks.map(task => {
                  const isCompleted = dayLogs[task.id] || false
                  return (
                    <div 
                      key={task.id} 
                      className={`task-item ${isCompleted ? 'completed' : ''}`}
                      onClick={() => handleToggleTask(task.id)}
                    >
                      <span className={isCompleted ? 'text-success' : ''}>{task.name}</span>
                      <div className="task-checkbox">
                        <Check size={16} strokeWidth={3} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
