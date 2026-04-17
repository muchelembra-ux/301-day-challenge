import { useState, useEffect } from 'react'
import { Target, CheckCircle2, Settings } from 'lucide-react'
import ProgressTab from './components/Tabs/ProgressTab'
import UpdationTab from './components/Tabs/UpdationTab'
import SettingsTab from './components/Tabs/SettingsTab'
import { db } from './firebase'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'

const CHALLENGE_DOC_ID = 'main-challenge'

function App() {
  const [activeTab, setActiveTab] = useState('progress')
  const [challengeData, setChallengeData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const docRef = doc(db, 'challenges', CHALLENGE_DOC_ID)
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setChallengeData(docSnap.data())
        setError(null)
      } else {
        // Initialize if not exists
        const initialData = {
          startDate: null,
          endDate: null,
          isActive: false,
          tasks: [], // {id, name, categoryId}
          categories: [], // {id, name}
          progressLogs: {}, // { 'YYYY-MM-DD': { taskId: boolean } }
          totalEarnings: 0 // Optional earnings tracking
        }
        setDoc(docRef, initialData).catch(err => {
          console.error("Error creating document:", err)
          setError(err.message)
        })
        setChallengeData(initialData)
      }
      setLoading(false)
    }, (err) => {
      console.error("Firestore error:", err)
      setError(err.message)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  if (loading) {
    return <div className="layout flex justify-center items-center h-screen"><p className="text-xl text-accent">Loading Data...</p></div>
  }

  if (error) {
    return (
      <div className="layout flex-col justify-center items-center h-screen p-6 text-center gap-4">
        <p className="text-xl text-danger font-bold">Database Permission Denied</p>
        <p className="text-sm text-text-secondary">{error}</p>
        <div className="text-sm bg-bg-secondary p-4 rounded-md text-left w-full border border-danger overflow-auto">
          <strong>How to fix this:</strong><br/>
          <ol className="list-decimal pl-4 mt-2">
            <li>Go to your <a href="https://console.firebase.google.com/" target="_blank" className="text-accent underline">Firebase Console</a></li>
            <li>Select your project <b>challenge-300-2026</b></li>
            <li>Click on <b>Firestore Database</b> in the sidebar</li>
            <li>Go to the <b>Rules</b> tab</li>
            <li>Replace the existing rules with the following code to allow access:</li>
          </ol>
          <pre className="text-accent mt-4 bg-bg-primary p-2 rounded text-xs whitespace-pre-wrap">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
          </pre>
          <p className="mt-2 text-xs text-text-secondary">Note: This allows anyone to read/write to your database. Since this is a personal app, it's fine for now.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="layout">
      <main className="main-content">
        {activeTab === 'progress' && <ProgressTab data={challengeData} />}
        {activeTab === 'updation' && <UpdationTab data={challengeData} docId={CHALLENGE_DOC_ID} />}
        {activeTab === 'settings' && <SettingsTab data={challengeData} docId={CHALLENGE_DOC_ID} />}
      </main>

      <nav className="bottom-nav">
        <button 
          className={`nav-item ${activeTab === 'progress' ? 'active' : ''}`}
          onClick={() => setActiveTab('progress')}
        >
          <Target size={24} />
          <span>Progress</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'updation' ? 'active' : ''}`}
          onClick={() => setActiveTab('updation')}
        >
          <CheckCircle2 size={24} />
          <span>Updation</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={24} />
          <span>Settings</span>
        </button>
      </nav>
    </div>
  )
}

export default App
