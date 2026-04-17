import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase'
import { Plus, Trash2, Play, Square, AlertTriangle } from 'lucide-react'

export default function SettingsTab({ data, docId }) {
  const [newCategory, setNewCategory] = useState('')
  const [newTaskName, setNewTaskName] = useState('')
  const [newTaskCategory, setNewTaskCategory] = useState('')
  const [earningsInput, setEarningsInput] = useState(data?.totalEarnings || 0)
  const [earnedAmountInput, setEarnedAmountInput] = useState(data?.totalEarnedAmount || 0)
  const [showEndConfirm, setShowEndConfirm] = useState(false)

  const docRef = doc(db, 'challenges', docId)

  const handleStartChallenge = async () => {
    if (confirm("Are you sure you want to start a new 301-day challenge? This will set today as Day 1.")) {
      const startDate = new Date().toISOString().split('T')[0]
      // Calculate end date (301 days from start)
      const endDateObj = new Date()
      endDateObj.setDate(endDateObj.getDate() + 301)
      const endDate = endDateObj.toISOString().split('T')[0]

      await updateDoc(docRef, {
        isActive: true,
        startDate,
        endDate
      })
    }
  }

  const handleEndChallenge = async () => {
    await updateDoc(docRef, {
      isActive: false
    })
    setShowEndConfirm(false)
  }

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return
    const newCat = {
      id: Date.now().toString(),
      name: newCategory.trim()
    }
    await updateDoc(docRef, {
      categories: [...data.categories, newCat]
    })
    setNewCategory('')
  }

  const handleDeleteCategory = async (id) => {
    await updateDoc(docRef, {
      categories: data.categories.filter(c => c.id !== id),
      tasks: data.tasks.filter(t => t.categoryId !== id) // Remove associated tasks
    })
  }

  const handleAddTask = async () => {
    if (!newTaskName.trim() || !newTaskCategory) return
    const newTask = {
      id: Date.now().toString(),
      name: newTaskName.trim(),
      categoryId: newTaskCategory
    }
    await updateDoc(docRef, {
      tasks: [...data.tasks, newTask]
    })
    setNewTaskName('')
  }

  const handleDeleteTask = async (id) => {
    await updateDoc(docRef, {
      tasks: data.tasks.filter(t => t.id !== id)
    })
  }

  const handleUpdateEarnings = async () => {
    await updateDoc(docRef, {
      totalEarnings: Number(earningsInput)
    })
  }

  const handleUpdateEarnedAmount = async () => {
    await updateDoc(docRef, {
      totalEarnedAmount: Number(earnedAmountInput)
    })
  }

  return (
    <div className="flex-col gap-6 pb-6">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Challenge Status</h2>
        {data.isActive ? (
          <div className="flex-col gap-4">
            <p className="text-success font-semibold text-lg">Challenge is Active!</p>
            <div className="flex justify-between bg-bg-primary p-3 rounded-md">
              <span className="text-text-secondary text-sm">Started:</span>
              <span className="font-medium text-sm">{data.startDate}</span>
            </div>
            <div className="flex justify-between bg-bg-primary p-3 rounded-md">
              <span className="text-text-secondary text-sm">Ends:</span>
              <span className="font-medium text-sm">{data.endDate}</span>
            </div>
          </div>
        ) : (
          <div className="flex-col gap-4">
            <p className="text-sm mb-4">Start a new 301-day challenge and track your daily habits and progress.</p>
            <button className="btn btn-primary" onClick={handleStartChallenge}>
              <Play size={18} /> Start 301 Day Challenge
            </button>
          </div>
        )}
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Earnings Configuration</h2>
        <div className="flex-col gap-4">
          <div className="flex-col gap-2">
            <label className="text-sm text-text-secondary font-medium">Earnings Goal (₹)</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                value={earningsInput}
                onChange={(e) => setEarningsInput(e.target.value)}
                placeholder="Total Earnings Goal"
              />
              <button className="btn btn-primary" onClick={handleUpdateEarnings}>
                Save
              </button>
            </div>
          </div>
          
          <div className="flex-col gap-2 mt-2">
            <label className="text-sm text-text-secondary font-medium">Current Total Earned (₹)</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                value={earnedAmountInput}
                onChange={(e) => setEarnedAmountInput(e.target.value)}
                placeholder="Edit Current Earned"
              />
              <button className="btn btn-primary" onClick={handleUpdateEarnedAmount}>
                Update
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Categories</h2>
        <div className="flex gap-2 mb-4">
          <input 
            type="text" 
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New Category Name"
          />
          <button className="btn btn-primary" onClick={handleAddCategory}>
            <Plus size={18} />
          </button>
        </div>
        <div className="flex-col gap-2">
          {data.categories.map(cat => (
            <div key={cat.id} className="flex justify-between items-center bg-bg-primary p-3 rounded-md">
              <span>{cat.name}</span>
              <button className="btn-icon text-danger" onClick={() => handleDeleteCategory(cat.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {data.categories.length === 0 && <p className="text-sm text-center mt-2 text-text-secondary">No categories added.</p>}
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Tasks</h2>
        <div className="flex-col gap-2 mb-4">
          <input 
            type="text" 
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            placeholder="New Task Name"
          />
          <div className="flex gap-2 mt-2">
            <select 
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value)}
            >
              <option value="">Select Category</option>
              {data.categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={handleAddTask}>
              <Plus size={18} />
            </button>
          </div>
        </div>
        <div className="flex-col gap-2 mt-4">
          {data.tasks.map(task => {
            const cat = data.categories.find(c => c.id === task.categoryId)
            return (
              <div key={task.id} className="flex justify-between items-center bg-bg-primary p-3 rounded-md">
                <div className="flex-col gap-1">
                  <span className="font-medium text-text-primary">{task.name}</span>
                  <span className="text-xs text-text-secondary">{cat?.name}</span>
                </div>
                <button className="btn-icon text-danger" onClick={() => handleDeleteTask(task.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            )
          })}
          {data.tasks.length === 0 && <p className="text-sm text-center text-text-secondary mt-2">No tasks added.</p>}
        </div>
      </div>

      {data.isActive && (
        <div className="card border-danger mt-10">
          <h2 className="text-xl font-semibold mb-2 text-danger flex items-center gap-2">
            <AlertTriangle size={20} /> Danger Zone
          </h2>
          <p className="text-sm text-text-secondary mb-6">
            Ending the challenge will stop tracking current progress. Only do this if you are giving up or starting over.
          </p>
          
          {showEndConfirm ? (
            <div className="flex-col gap-3 bg-bg-primary p-4 rounded-md border border-danger">
              <p className="text-sm font-semibold text-center">Are you absolutely sure?</p>
              <div className="flex gap-2">
                <button className="btn btn-secondary flex-1" onClick={() => setShowEndConfirm(false)}>
                  Cancel
                </button>
                <button className="btn btn-danger flex-1" onClick={handleEndChallenge}>
                  Yes, End It
                </button>
              </div>
            </div>
          ) : (
            <button className="btn btn-danger w-full" onClick={() => setShowEndConfirm(true)}>
              <Square size={18} /> End Challenge
            </button>
          )}
        </div>
      )}
    </div>
  )
}
