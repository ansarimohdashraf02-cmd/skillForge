import { useState,useEffect } from 'react'
import './App.css'
import Dashboard from './pages/Dashboard' 
import Sidebar from './components/Sidebar'
import AddSkill from './components/AddSkill'
import LogSession from './components/LogSession'
import { Routes, Route } from 'react-router-dom'
import SkillDetail from './pages/SkillDetail'
import Analytics from './pages/Analytics'

function App() {

  const [skills, setSkills] = useState(() => {
    const saved = localStorage.getItem('skills')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(()=>{
    localStorage.setItem('skills', JSON.stringify(skills))
  }, [skills])

  function handleAddSkill(newSkillData) {
    const newSkill = {
      id: crypto.randomUUID(),
      name: newSkillData.name.trim(),
      weeklyTarget: Number(newSkillData.weeklyTarget),
      goal: newSkillData.goal.trim(),
      alertAfterDays: 3,
      createdAt: new Date().toISOString(),
      sessions: [],
      resources: [],
      milestones: [],
    }
    setSkills((prev) => [...prev, newSkill])
    setIsAddSkillOpen(false)
  }

  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false)

  function openAddSkill() {
    setIsAddSkillOpen(true)
  }

  function closeAddSkill() {
    setIsAddSkillOpen(false)
    setEditingSkill(null)
  }

  function handleDeleteSkill(id) {
    setSkills((prev) => prev.filter((skill) => skill.id !== id))
  } 

  const [editingSkill, setEditingSkill] = useState(null)

  // Opens the modal in EDIT mode
  function openEditSkill(skill) {
    setEditingSkill(skill)
    setIsAddSkillOpen(true)
  }

  // Saves the updated skill
  function handleUpdateSkill(updatedData) {
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === updatedData.id
          ? {
              ...skill,
              name: updatedData.name.trim(),
              weeklyTarget: Number(updatedData.weeklyTarget),
              goal: updatedData.goal.trim(),
            }
          : skill
      )
    )
    setEditingSkill(null)
    setIsAddSkillOpen(false)
  }

  const [isLogSessionOpen,setIsLogSessionOpen]=useState(false)
  const [loggingSkill,setLoggingSkill]=useState(null)

  function onOpenLog(skill){
    setIsLogSessionOpen(true)
    setLoggingSkill(skill)
  }

  function onCloseLog(){
    setIsLogSessionOpen(false)
    setLoggingSkill(null)
  }

  function handleLog(skillId, sessionData) {
    const newSession = {
      id: crypto.randomUUID(),
      hours: Number(sessionData.hours),
      date: sessionData.date,
      notes: sessionData.notes.trim(),
    }

    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId
          ? { ...skill, sessions: [...skill.sessions, newSession] }
          : skill
      )
    )

    onCloseLog()
  }

  //  Delete a session
  function handleDeleteSession(skillId, sessionId) {
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId
          ? {
              ...skill,
              sessions: skill.sessions.filter((s) => s.id !== sessionId),
            }
          : skill
      )
    )
  }

  //  Add a milestone
  function handleAddMilestone(skillId, title) {
    const newMilestone = {
      id: crypto.randomUUID(),
      title: title.trim(),
      completed: false,
    }

    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId
          ? { ...skill, milestones: [...skill.milestones, newMilestone] }
          : skill
      )
    )
  }

  //  Toggle milestone completed/incomplete
  function handleToggleMilestone(skillId, milestoneId) {
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId
          ? {
              ...skill,
              milestones: skill.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : skill
      )
    )
  }

  //  Delete a milestone
  function handleDeleteMilestone(skillId, milestoneId) {
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId
          ? {
              ...skill,
              milestones: skill.milestones.filter((m) => m.id !== milestoneId),
            }
          : skill
      )
    )
  }

  //  Update notes (auto-saves to localStorage via your useEffect)
  function handleAddLink(skillId, title, url, type = 'link') {
    const newLink = {
      id: crypto.randomUUID(),
      title,
      url,
      type, // 'youtube' | 'doc' | 'link'
    }

    setSkills((prev) =>
      prev.map((s) =>
        s.id === skillId
          ? { ...s, resources: [...(s.resources || []), newLink] }
          : s
      )
    )
  }

  function handleAddFile(skillId, title, fileData) {
    const newFile = {
      id: crypto.randomUUID(),
      title,
      fileData,
      type: 'file',
    }

    setSkills((prev) =>
      prev.map((s) =>
        s.id === skillId
          ? { ...s, resources: [...(s.resources || []), newFile] }
          : s
      )
    )
  }

  function handleDeleteResource(skillId, resourceId) {
    setSkills((prev) =>
      prev.map((s) =>
        s.id === skillId
          ? {
              ...s,
              resources: (s.resources || []).filter((r) => r.id !== resourceId),
            }
          : s
      )
    )
  }

  return (
    <div className="w-full h-screen flex flex-col lg:flex-row relative">
      <Sidebar isOpen={isAddSkillOpen} onOpen={openAddSkill} skills={skills}/>

      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              isOpen={isAddSkillOpen}
              onOpen={openAddSkill}
              skills={skills}
              onDeleteSkill={handleDeleteSkill}
              onEditSkill={openEditSkill}
              onOpenLog={onOpenLog}
            />
          }
        />
        <Route
          path="/analytics"
          element={<Analytics skills={skills} />}
        />
        <Route
          path="/skills/:id"
          element={
            <SkillDetail
              skills={skills}
              onOpenLog={onOpenLog}
              onDeleteSession={handleDeleteSession}
              onAddMilestone={handleAddMilestone}
              onToggleMilestone={handleToggleMilestone}
              onDeleteMilestone={handleDeleteMilestone}
              onAddFile={handleAddFile}
              onAddLink={handleAddLink}
              onDeleteResource={handleDeleteResource}
            />
          }
        />
      </Routes>  

      <AddSkill isOpen={isAddSkillOpen} onClose={closeAddSkill} 
        handleAddSkill={handleAddSkill} handleUpdateSkill={handleUpdateSkill} editingSkill={editingSkill} />

      <LogSession isOpen={isLogSessionOpen}  skill={loggingSkill}  onClose={onCloseLog}
        handleLog={handleLog}/>
    </div>
  )
}

export default App
