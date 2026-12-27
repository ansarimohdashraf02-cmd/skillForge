import React,{useState,useEffect} from 'react'
import {Plus,Flame,Clock,AlertTriangle} from 'lucide-react'
import Skill from '../components/Skill'
import { isThisWeek, getStreak } from '../utils/dateUtils'

const Dashboard = (props) => {
  
  const totalTarget = props.skills.reduce(
    (sum, skill) => sum + Number(skill.weeklyTarget || 0),
    0
  )

  const streak = getStreak(props.skills)

  const totalLogged = props.skills.reduce((sum, skill) => {
    const skillHours = skill.sessions
      .filter((session) => isThisWeek(session.date))
      .reduce((s, session) => s + Number(session.hours || 0), 0)
    return sum + skillHours
  }, 0).toFixed(1)

  const goalsMet = props.skills.filter((skill) => {
    const logged = skill.sessions
      .filter((s) => isThisWeek(s.date))
      .reduce((sum, s) => sum + Number(s.hours || 0), 0)
    return logged >= Number(skill.weeklyTarget || 0)
  }).length

  const MS_PER_DAY = 24 * 60 * 60 * 1000
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const skillsonAlert = props.skills.filter((skill) => {
    const alertDays = Number(skill.alertAfterDays ?? 3)

    const created = new Date(skill.createdAt)
    created.setHours(0, 0, 0, 0)
    const daysSinceCreated = Math.floor((today - created) / MS_PER_DAY)

    if (daysSinceCreated < alertDays) {
      return false
    }

    if (skill.sessions.length === 0) {
      return true
    }

    const latestSessionTime = Math.max(
      ...skill.sessions.map((s) => {
        const d = new Date(s.date + 'T00:00:00')
        d.setHours(0, 0, 0, 0)
        return d.getTime()
      })
    )
    const daysSinceLastSession = Math.floor((today - latestSessionTime) / MS_PER_DAY)
    return daysSinceLastSession >= alertDays
  })

  return ( 
    <div className="w-full lg:w-[80%] min-h-full md:h-full flex flex-col p-4 md:p-8 overflow-y-auto md:overflow-hidden custom-scrollbar">

        <div className="w-full flex justify-between items-center">
            
            <div className="flex flex-col gap-1 ">
                <h1 className="text-3xl font-bold font-serif text-main">Overview</h1>  
                <p className="text-muted text-sm">Daily practice log and weekly targets</p>              
            </div>

            <button className={`flex items-center gap-2 p-2 rounded-lg bg-accent hover:bg-accent/90 text-[#FAF7F2] text-sm font-semibold cursor-pointer transition-colors`} onClick={props.onOpen}>
              <Plus size={16} strokeWidth={3} /> Add Skill
            </button>

        </div>

        <div className="w-full grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
        
          <div className="row-span-3 grid grid-rows-subgrid gap-1.5 bg-card border border-subtle rounded-xl py-3 px-5">

            <div className='flex gap-2 text-muted text-sm items-center'>
              <Flame size={14} strokeWidth={3} />
              <h2>STREAK</h2>
            </div>

            <h2 className="text-2xl font-bold text-main">
              <span>{streak}</span> {streak === 1 ? 'Day' : 'Days'}
            </h2>

          </div>

          <div className="row-span-3 grid grid-rows-subgrid gap-1.5 bg-card border border-subtle rounded-xl py-3 px-5">

            <h2 className='text-muted text-sm'>
              ACTIVE SKILLS
            </h2>

            <h2 className="text-2xl font-bold text-main">
              <span>{props.skills.length}</span> {props.skills.length===1? 'Skill':'Skills'}
            </h2>

            <p className="text-muted text-sm">
              <span>{skillsonAlert.length}</span> on alert
            </p>

          </div>

          <div className="row-span-3 col-span-2 md:col-span-1 grid grid-rows-subgrid gap-1.5 bg-card border border-subtle rounded-xl py-3 px-5">

            <div className='flex gap-2 text-muted text-sm items-center'>
              <Clock size={14} strokeWidth={3} />
              <h2>WEEKLY HOURS</h2>
            </div>

            <h2 className="text-2xl font-bold text-main">
              <span>{totalLogged} / {totalTarget}</span> hrs
            </h2>

            <p className="text-muted text-sm">
              {goalsMet} of {props.skills.length} weekly {props.skills.length>1? 'targets' : 'target'} met
            </p>

          </div>

        </div>

        {skillsonAlert.length > 0 && (
          <div className="w-full mt-6 p-2 rounded-xl bg-card border border-subtle border-l-4 border-l-highlight flex items-start gap-3">

          <AlertTriangle className="text-highlight shrink-0 mt-0.5" size={18} strokeWidth={3} />
          
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-main">Needs Attention</h2>

            <ul className="flex flex-col gap-0.5 text-xs text-muted">

              {skillsonAlert.map((skill) => (
                <li key={skill.id} className="flex items-center gap-1 font-medium text-main">
                  {skill.name} has not been practiced for more than {skill.alertAfterDays} days
                </li>
              ))}

            </ul>

          </div>

        </div>
        )}

        <h2 className="text-sm font-bold text-muted mt-6">Tracked Skills</h2>

        {props.skills.length === 0 ? 
          (
          <div className="w-full min-h-[10rem] flex flex-col items-center justify-center gap-2 bg-card border border-subtle rounded-xl mt-4">
            <h2 className="text-sm font-semibold text-muted">No skills added yet</h2>
            <p className="text-xs text-muted">Click on the "Add Skill" button to start tracking your skills.</p>
          </div>) :
          (
          <div className="md:min-h-0 md:flex-1 flex flex-col gap-3 mt-3 md:overflow-y-auto custom-scrollbar pr-1">
            {props.skills.map((skill) => (
              <Skill key={skill.id} skill={skill} onDelete={props.onDeleteSkill} onEdit={props.onEditSkill} onOpenLog={props.onOpenLog}/>
            ))}
          </div>
          )
        }

    </div>    
  )
}

export default Dashboard
