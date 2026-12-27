import React from 'react'
import { useState,useEffect} from 'react'
import EmptyErrorCard from './EmptyErrorCard'

function AddSkill(props) {

    const [skillName, setSkillName] = useState('')
    const [weeklyTarget, setWeeklyTarget] = useState('')
    const [goal, setGoal] = useState('')
    const [openError, setOpenError] = useState(false)

    useEffect(() => {
        if (props.editingSkill) {
            setSkillName(props.editingSkill.name)
            setWeeklyTarget(String(props.editingSkill.weeklyTarget))
            setGoal(props.editingSkill.goal || '')
        } else {
            setSkillName('')
            setWeeklyTarget('')
            setGoal('')
        }
    }, [props.editingSkill])

    function handleSubmit(e) {

        e.preventDefault()

        if (!skillName.trim() || !weeklyTarget.trim()) {
            setOpenError(true)
            return
        }    

        setOpenError(false)

        if (props.editingSkill) {
            props.handleUpdateSkill({
                id: props.editingSkill.id,
                name: skillName.trim(),
                weeklyTarget: weeklyTarget.trim(),
                goal: goal.trim(),
            })
            } else {
            props.handleAddSkill({
                name: skillName.trim(),
                weeklyTarget: weeklyTarget.trim(),
                goal: goal.trim(),
            })
        }
        
        setSkillName('')
        setWeeklyTarget('')
        setGoal('')

    }    

    if (!props.isOpen) {
        return null
    }

    return (
        <div className="w-[90%] md:w-[50%] lg:w-[30%] absolute top-[50%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 z-50 bg-card border border-subtle rounded-xl flex flex-col gap-2" >

            <div className="h-[3rem] flex items-center text-xl font-serif font-bold text-main bg-hover p-4 rounded-t-lg">{props.editingSkill ? 'Edit Skill' : 'Add Skill'}</div>

            <form  id="add-skill-form" onSubmit={handleSubmit} className="flex flex-col gap-2 p-4 relative">

                <div>
                    <label htmlFor="skillName" className="text-xs text-muted">Skill Name</label>
                    <input type="text" id="skillName" name="skillName" value={skillName} placeholder="Eg: React,DSA,JavaScript" className="h-[2rem] w-full px-2 py-1 border border-subtle rounded-lg bg-card text-xs text-main focus:outline-none focus:ring-2 focus:ring-main focus:border-transparent placeholder:text-muted placeholder:text-xs" 
                    onChange={(e) => setSkillName(e.target.value)}/>  
                </div>

                <div>
                    <label htmlFor="weeklyTarget" className="text-xs text-muted">Weekly Target (in hours)</label>
                    <input type="number" id="weeklyTarget" name="weeklyTarget" value={weeklyTarget} min={1} placeholder="Eg: 5,10,15" className="h-[2rem] w-full px-2 py-1 border border-subtle rounded-lg bg-card text-xs text-main focus:outline-none focus:ring-2 focus:ring-main focus:border-transparent placeholder:text-muted placeholder:text-xs" 
                    onChange={(e) => setWeeklyTarget(e.target.value)}/>  
                </div>

                <div>
                    <label htmlFor="Goal" className="text-xs text-muted">Main Goal / Description</label>
                    <textarea rows="4" id="Goal" name="Goal" value={goal} placeholder="Eg: Master React concepts,hooks,contextAPI" className="h-[4rem] w-full p-2 border border-subtle rounded-lg bg-card text-xs text-main focus:outline-none focus:ring-2 focus:ring-main focus:border-transparent placeholder:text-muted placeholder:text-xs" 
                    onChange={(e) => setGoal(e.target.value)}/>  
                </div>

                <EmptyErrorCard isOpen={openError} error="Please fill in all required fields." setError={setOpenError} />

            </form>

            <div className="h-[3rem] w-full flex items-center justify-end gap-4 p-4 rounded-b-lg bg-hover">

                <button type="button" className="px-4 py-2 bg-page hover:bg-[#8C8278]/20 text-sm font-semibold rounded-lg cursor-pointer transition-colors" 
                onClick={() => {props.onClose(); setSkillName(''); setWeeklyTarget(''); setGoal(''); setOpenError(false)}}>Cancel</button>

                <button type="submit" form="add-skill-form" className="px-4 py-2 bg-accent hover:bg-accent/90 text-[#FAF7F2] text-sm font-semibold rounded-lg cursor-pointer transition-colors">{props.editingSkill ? 'Save Changes' : 'Add Skill'}</button>

            </div>

        </div>
    )    
    
}

export default AddSkill