import React from 'react';
import { useState } from 'react';
import EmptyErrorCard from './EmptyErrorCard'
import { toLocalDateStr } from '../utils/dateUtils'

function LogSession(props){

    const today = toLocalDateStr(new Date())
    const [hoursPracticed, setHoursPracticed] = useState('')
    const [date, setDate] = useState(today)
    const [Notes, setNotes] = useState('')
    const [openError, setOpenError] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')

    function handleCancel() {
        setHoursPracticed('')
        setDate(today)
        setNotes('')
        setOpenError(false)
        setErrorMsg('')
        props.onClose()
    }

    function handleLogSession(e){

        e.preventDefault()

        if (!hoursPracticed || Number(hoursPracticed) <= 0) {
            setErrorMsg('Please enter hours greater than 0.')
            setOpenError(true)
            return
        }

        if (!date) {
            setErrorMsg('Please select a date.')
            setOpenError(true)
            return
        }

        props.handleLog(props.skill.id,{hours:hoursPracticed,date,notes:Notes,})

        handleCancel()
    }

    if(!props.isOpen || !props.skill){
        return null
    }

    return (
        <div className="w-[90%] md:w-[50%] lg:w-[30%] absolute top-[50%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 z-50 bg-card border border-subtle rounded-xl flex flex-col gap-2" >

            <div className="h-[3rem] flex items-center text-xl font-serif font-bold text-main bg-hover p-4 rounded-t-lg">Log Session - {props.skill.name}</div>

            <form  id="log-session-form" onSubmit={handleLogSession} className="flex flex-col gap-2 p-4 relative">

                <div>
                    <label htmlFor="HoursPracticed" className="text-xs text-muted">Hours Practiced</label>
                    <input type="number" id="HoursPracticed" name="HoursPracticed" value={hoursPracticed} min={0.5} step={0.5} placeholder="Eg: 0.5,1,2" className="h-[2rem] w-full px-2 py-1 border border-subtle rounded-lg bg-card text-xs text-main focus:outline-none focus:ring-2 focus:ring-main focus:border-transparent placeholder:text-muted placeholder:text-xs" 
                    onChange={(e) => setHoursPracticed(e.target.value)}/>  
                </div>

                <div>
                    <label htmlFor="Date" className="text-xs text-muted">Date</label>
                    <input type="date" id="Date" name="Date" value={date} max={today}
                     min={props.skill.createdAt?.split('T')[0]}
                     className="h-[2rem] w-full px-2 py-1 border border-subtle rounded-lg bg-card text-xs text-main focus:outline-none focus:ring-2 focus:ring-main focus:border-transparent placeholder:text-muted placeholder:text-xs" 
                    onChange={(e) => setDate(e.target.value)}/>  
                </div>

                <div>
                    <label htmlFor="Notes" className="text-xs text-muted">Notes (Optional)</label>
                    <textarea rows="4" id="Notes" name="Notes" value={Notes} placeholder="Eg: Finished practicing React hooks" 
                    className="h-[4rem] w-full p-2 border border-subtle rounded-lg bg-card text-xs text-main focus:outline-none focus:ring-2 focus:ring-main focus:border-transparent placeholder:text-muted placeholder:text-xs" 
                    onChange={(e) => setNotes(e.target.value)}/>  
                </div>

                <EmptyErrorCard isOpen={openError} error={errorMsg} setError={setOpenError} />

            </form>

            <div className="h-[3rem] w-full flex items-center justify-end gap-4 p-4 rounded-b-lg bg-hover">

                <button type="button" className="px-4 py-2 bg-page hover:bg-[#8C8278]/20 text-sm font-semibold rounded-lg cursor-pointer transition-colors" 
                onClick={handleCancel}>Cancel</button>

                <button type="submit" form="log-session-form" className="px-4 py-2 bg-accent hover:bg-accent/90 text-[#FAF7F2] text-sm font-semibold rounded-lg cursor-pointer transition-colors">Log Session</button>

            </div>

        </div>
    )
}

export default LogSession;