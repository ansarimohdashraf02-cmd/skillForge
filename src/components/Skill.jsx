import React from 'react'
import {Plus,Trash,Pencil,ArrowRight} from 'lucide-react'
import { isThisWeek, getCompletedDaysThisWeek } from '../utils/dateUtils'
import { NavLink } from 'react-router-dom'

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

const Skill = (props) => {

    const completedDays = getCompletedDaysThisWeek(props.skill.sessions)

    const loggedHours = props.skill.sessions
    .filter((session) => isThisWeek(session.date))
    .reduce((sum, session) => sum + Number(session.hours || 0), 0)

    const completionPercentage = props.skill.weeklyTarget ? Math.min((loggedHours / props.skill.weeklyTarget) * 100, 100) : 0

  return (

    <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-card border border-subtle rounded-xl gap-4 md:gap-8">

        <div className="w-full md:min-w-0  flex-1 flex flex-col gap-2">

            <NavLink to={`/skills/${props.skill.id}`} className="group w-fit">
                <h2 className="flex gap-2 items-center text-lg font-semibold text-main capitalize cursor-pointer group-hover:text-accent transition-colors">
                    {props.skill.name}
                    <ArrowRight size={16} strokeWidth={3} className="group-hover:text-accent group-hover:translate-x-0.5 active:translate-x-0.5 transition-all duration-200" />
                </h2>
            </NavLink>

            <div className="flex items-center justify-between">
               <div className="text-sm text-muted"><span>{loggedHours.toFixed(1)}</span> / <span>{props.skill.weeklyTarget}</span> hrs</div>
               <h3  className="text-sm text-muted"><span>{completionPercentage.toFixed(0)}</span>%</h3>
            </div>

            <div className='w-full h-2 rounded-full bg-muted/20'>
                <div className='h-full bg-accent rounded-full' style={{ width: `${completionPercentage}%` }}></div>
            </div>

        </div>

        <div className="shrink-0 w-full md:w-auto flex items-center justify-between gap-2">

            {DAYS.map((day, index) => (
            <div key={index} className="flex flex-col gap-1.5 items-center">
                <span className="text-xs text-muted">{day}</span>
                <div
                className={`w-4 h-4 rounded-sm ${
                    completedDays[index]
                    ? 'bg-accent'
                    : 'bg-hover border border-subtle'
                }`}
                />
            </div>
            ))}

        </div>

        <div className="shrink-0 w-full md:w-auto flex gap-2 items-center justify-end">

            <button className="p-2 rounded-lg text-muted hover:text-main bg-hover hover:bg-[#8C8278]/20 border border-transparent hover:border-subtle cursor-pointer transition-colors"
            onClick={() => props.onEdit(props.skill)}>
                <Pencil size={20} strokeWidth={3} />
            </button>

            <button className="p-2 rounded-lg text-[#B84A39] bg-hover hover:bg-[#F5E0DC] dark:hover:text-[#E88B7A] dark:hover:bg-[#3A1F1B] border border-transparent hover:border-[#E8B4AA] dark:hover:border-[#6E342C] cursor-pointer transition-colors"
            onClick={() => props.onDelete(props.skill.id)}>
              <Trash size={20} strokeWidth={3} />
            </button>

            <button className="text-sm text-main bg-hover hover:bg-[#8C8278]/20 hover:text-main/80 border border-subtle font-semibold p-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
            onClick={() => props.onOpenLog(props.skill)}>
            <Plus size={16} strokeWidth={3} /> Log Session

        </button>

        </div>

    </div>

  )
}

export default Skill
