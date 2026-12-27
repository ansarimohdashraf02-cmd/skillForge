import React from 'react'
import {useState} from 'react'
import {NavLink,useParams} from 'react-router-dom'
import { MoveLeft, Plus, Dot, Trash2, Upload, PlayCircle, FileText, Link2 } from 'lucide-react'
import { isThisWeek } from '../utils/dateUtils'
import EmptyErrorCard from '../components/EmptyErrorCard'

const SkillDetail = (props) => {
    
    const { id } = useParams()
    const skill = props.skills.find((s) => s.id === id)

    const [activeTab, setActiveTab] = useState('sessions')
    const [milestone, setMilestone] = useState('')
    const [MilestoneErrorMsg, setMilestoneErrorMsg] = useState(false)
    const [notesTitle,setNotesTitle] = useState('')
    const [linkTitle,setLinkTitle] = useState('')
    const [resourceError, setResourceError] = useState(false)


    if (!skill) {
        return (
        <div className='w-full lg:w-[80%] h-full flex flex-col items-center justify-center gap-3 p-8 bg-page'>
            <p className='text-muted text-sm'>Skill not found.</p>
            <NavLink to="/" className='text-sm text-main underline'>
            Back to Dashboard
            </NavLink>
        </div>
        )
    } 

    const sessions = skill.sessions || []
    const milestones = skill.milestones || []

    const weekHours = sessions
        .filter((s) => isThisWeek(s.date))
        .reduce((sum, s) => sum + Number(s.hours || 0), 0).toFixed(1)

    const totalHours = sessions.reduce((sum, s) => sum + Number(s.hours || 0), 0).toFixed(1)
    const weeklyTarget = Number(skill.weeklyTarget || 0)
    const progress = weeklyTarget > 0 ? Math.min(100, Math.round((weekHours / weeklyTarget) * 100)) : 0
    const remaining = Math.max(0, weeklyTarget - weekHours)
    const startedDate = new Date(skill.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    })

    function handleMilestones(e){
        e.preventDefault()
        if(milestone.trim()==''){
            setMilestoneErrorMsg(true)
            return
        }
        props.onAddMilestone(skill.id,milestone)
        setMilestone('')
        setMilestoneErrorMsg(false)
    }

    const doneMilestones = milestones.filter((ms) => ms.completed).length

    const resources = skill.resources || []

    function handleAddLink(e) {
        e.preventDefault()
        const trimmedUrl = linkTitle.trim()
        if (!trimmedUrl || !notesTitle.trim()) {
            setResourceError(true)
            return
        }

        const finalUrl = trimmedUrl.startsWith('http') ? trimmedUrl : `https://${trimmedUrl}`
        const isYoutube = finalUrl.includes('youtube.com') || finalUrl.includes('youtu.be')
        const isDoc = finalUrl.includes('docs.google.com') || finalUrl.endsWith('.pdf')

        props.onAddLink(
            skill.id,
            notesTitle.trim(),
            finalUrl,
            isYoutube ? 'youtube' : isDoc ? 'doc' : 'link'
        )

        setNotesTitle('')
        setLinkTitle('')
        setResourceError(false)
    }

    function handleFileUpload(e) {
        const file = e.target.files[0]
        if (!file) return

        if (file.size > 1.5 * 1024 * 1024) {
            setResourceError(true)
            e.target.value = ''
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            props.onAddFile(
            skill.id,
            notesTitle.trim() || file.name,
            reader.result
            )
            setNotesTitle('')
            setResourceError(false)
        }
        reader.readAsDataURL(file)
        e.target.value = ''
    }

  return (
    <div className='w-full lg:w-[80%] min-h-full md:h-full flex flex-col py-2 md:py-4 px-4 md:px-8 bg-page overflow-y-auto md:overflow-hidden custom-scrollbar'>

        <NavLink to="/" className='text-muted hover:text-main hover:bg-hover p-2 cursor-pointer text-sm flex items-center gap-2 rounded-4xl w-max'>
            <MoveLeft size={16} strokeWidth={3} /> Back to Dashboard
        </NavLink>
      
        <div className='mt-3 md:mt-6 flex justify-between items-center'>

            <div className='flex flex-col gap-2'>
                <h1 className='font-serif text-main text-3xl font-semibold'>{skill.name}</h1>
                {skill.goal? <p className='text-muted text-sm'>{skill.goal}</p>:null}
            </div>

            <button className='flex items-center gap-2 p-2 text-page bg-accent rounded-lg cursor-pointer hover:opacity-80' onClick={()=>props.onOpenLog(skill)}>
                <Plus size={16} strokeWidth={3} /> Log Session
            </button>

        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 md:mt-6'>

            <div className='flex flex-1 flex-col gap-2 bg-card rounded-lg p-4 border border-subtle'>

                <h2 className='text-xs md:text-sm text-muted font-semibold'>THIS &nbsp;&nbsp; WEEK</h2>

                <div className='flex justify-between items-center  font-semibold'>
                    <h2 className='text-main text-2xl md:text-3xl'>{weekHours} / {weeklyTarget} hrs</h2>
                    <h2 className='text-main text-sm'>{progress} %</h2>
                </div>

                <div className='w-full h-2 rounded-full bg-muted/20'>
                    <div className='h-full bg-accent rounded-full' style={{ width: `${progress}%` }}></div>
                </div>  

            </div>

            <div className='flex flex-1 flex-col gap-2 bg-card rounded-lg p-4 border border-subtle'>

                <h2 className='text-xs md:text-sm text-muted font-semibold'>ALL-TIME 
                    &nbsp;&nbsp;LOGGED</h2>

                <h2 className='text-main text-2xl md:text-3xl font-semibold'>{totalHours} hrs</h2>

                <p className='text-muted text-xs md:text-sm font-semibold flex gap-2'>{sessions.length} sessions logged<Dot size={16}strokeWidth={3} /> Started {startedDate}</p>

            </div>

        </div>

        <div className='flex justify-between md:justify-evenly items-center mt-6'>

            <button
                onClick={() => setActiveTab('sessions')}
                className={`cursor-pointer hover:text-main hover:underline underline-offset-8 font-bold text-xs md:text-lg ${
                    activeTab === 'sessions'
                    ? 'text-main underline decoration-main decoration-2'
                    : 'text-muted'
                }`}
                >
                Session History ({sessions.length})
            </button>

            <button
                onClick={() => setActiveTab('milestones')}
                className={`cursor-pointer hover:text-main hover:underline underline-offset-8 font-bold text-xs md:text-lg ${
                    activeTab === 'milestones'
                    ? 'text-main underline decoration-main decoration-2'
                    : 'text-muted'
                }`}
                >
                Milestones ({doneMilestones}/{milestones.length})
            </button>

            <button
                onClick={() => setActiveTab('resources')}
                className={`cursor-pointer hover:text-main hover:underline underline-offset-8 font-bold text-xs md:text-lg ${
                    activeTab === 'resources'
                    ? 'text-main underline decoration-main decoration-2'
                    : 'text-muted'
                }`}
                >
                Notes & Resources
            </button>
            
        </div>

        <div className='md:flex-1 md:min-h-0 md:overflow-y-auto custom-scrollbar mt-4 bg-card border border-subtle rounded-xl p-1 md:p-5'>

            {activeTab === 'sessions' && (
                <div className='flex flex-col gap-1 md:gap-3'>
                    {sessions.map((session) => (
                        <div key={session.id} className='flex items-center justify-between p-4 text-main text-xs md:text-lg border-b border-subtle hover:bg-hover/50 rounded-2xl'>

                            <div className='flex gap-1 md:gap-10 lg:gap-20 shrink-0 whitespace-nowrap mr-2 md:mr-0'>
                                <h3 className='font-bold min-w-10 md:min-w-14'>{session.hours} hr</h3>
                                <h3 className='font-bold text-muted'>{session.date}</h3>
                            </div>

                            {session.notes=="" ? <h3></h3> : <h3 className='flex-1 min-w-0 wrap-break-word text-center'>{session.notes}</h3>}

                            <button className="p-1 md:p-2 ml-2 md:ml-0 rounded-lg text-[#B84A39] bg-hover hover:bg-[#F5E0DC] dark:hover:text-[#E88B7A] dark:hover:bg-[#3A1F1B] border border-transparent hover:border-[#E8B4AA] dark:hover:border-[#6E342C] cursor-pointer transition-colors"
                            onClick={() => props.onDeleteSession(skill.id,session.id)}>
                                <Trash2 size={20} strokeWidth={3} />
                            </button>

                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'milestones' && (
                <div className='flex flex-col p-2 md:p-0 gap-1 md:gap-3'>

                    <form onSubmit={handleMilestones} className='flex gap-2 md:gap-4 justify-between items-center'>
                        <input type='text' placeholder='Add a milestone...' value={milestone} className='px-4 py-1 md:py-2 rounded-xl flex-1 border border-subtle' 
                        onChange={(e) => setMilestone(e.target.value)}/>
                        <button type='submit' className='py-0.5 md:py-1 px-4 text-lg bg-accent border border-subtle rounded-xl text-page cursor-pointer hover:bg-accent/80'>Add</button>
                    </form>

                    <EmptyErrorCard isOpen={MilestoneErrorMsg} error="Please fill in all required fields." setError={setMilestoneErrorMsg} />

                    {milestones.map((ms) => (
                        <div key={ms.id} className='flex items-center justify-between p-4 text-main text-sm md:text-lg border-b border-subtle hover:bg-hover/50 rounded-2xl'>

                            <div className='flex items-center gap-4'>
                                <input id={`ms-${ms.id}`} type='checkbox' checked={ms.completed}
                                    onChange={() => props.onToggleMilestone(skill.id, ms.id)}
                                    className='w-4 h-4 accent-[#C86D51] cursor-pointer shrink-0' />
                                <label htmlFor={`ms-${ms.id}`}
                                    className={`cursor-pointer truncate ${
                                    ms.completed ? 'line-through text-muted' : 'text-main'
                                    }`}
                                >{ms.title}</label>
                            </div>

                            <button className="p-1 md:p-2 rounded-lg text-[#B84A39] bg-hover hover:bg-[#F5E0DC] dark:hover:text-[#E88B7A] dark:hover:bg-[#3A1F1B] border border-transparent hover:border-[#E8B4AA] dark:hover:border-[#6E342C] cursor-pointer transition-colors"
                            onClick={() => props.onDeleteMilestone(skill.id,ms.id)}>
                                <Trash2 size={20} strokeWidth={3} />
                            </button>

                        </div>
                    ))}

                    
                </div>
            )}

            {activeTab === 'resources' && (
                <div className='p-1 md:p-0 flex flex-col gap-1 md:gap-3'>

                    <form className='flex flex-col md:flex-row justify-between gap-2 md:gap-4 pb-2 md:pb-0 border-b-2 border-subtle md:border-transparent' onSubmit={handleAddLink}>

                        <input type='text' value={notesTitle} placeholder='Title' className='py-1 md:py-2 px-4 flex-1 rounded-xl border border-subtle' onChange={(e)=> setNotesTitle(e.target.value)}></input>

                        <input type='text' value={linkTitle} placeholder='Paste Link (youtube,doc,article)' className='py-1 md:py-2 px-4 flex-2 rounded-xl  border border-subtle ' onChange={(e)=> setLinkTitle(e.target.value)}></input>

                        <label className='flex items-center gap-2 py-1 md:py-2 px-3 rounded-xl bg-hover text-main border border-subtle cursor-pointer hover:bg-hover/80 shrink-0 transition-colors'>
                            <Upload size={16} strokeWidth={3} />File
                            <input type='file' accept='.pdf,.doc,.docx,.txt' onChange={handleFileUpload}
                                className='hidden'
                            />
                        </label>

                        <button type='submit' className='bg-accent hover:bg-accent/80 rounded-xl p-1 md:p-2 cursor-pointer text-page'
                        >Add</button>

                    </form>

                    <EmptyErrorCard isOpen={resourceError} error='Please enter a valid link and a title (or upload a file under 1.5 MB).' setError={setResourceError}
                    />

                    {resources.map((res) => (

                        <div key={res.id}
                            className='flex items-center justify-between p-2 md:p-4 text-main text-lg border-b border-subtle hover:bg-hover/50 rounded-2xl transition-colors'>

                            <a href={res.type === 'file' ? res.fileData : res.url}
                            target={res.type === 'file' ? undefined : '_blank'}
                            rel={res.type === 'file' ? undefined : 'noopener noreferrer'}
                            download={res.type === 'file' ? res.title : undefined}
                            className='flex items-center gap-4 min-w-0 flex-1 hover:text-accent transition-colors'>

                            <span className='p-1.5 md:p-2 rounded-lg bg-hover text-accent shrink-0'>
                                {res.type === 'youtube' ? (
                                <PlayCircle size={18} strokeWidth={2.5} />
                                ) : res.type === 'doc' || res.type === 'file' ? (
                                <FileText size={18} strokeWidth={2.5} />
                                ) : (
                                <Link2 size={18} strokeWidth={2.5} />
                                )}
                            </span>

                            <div className='flex flex-col min-w-0'>
                                <span className='text-sm md:text-base font-medium truncate'>{res.title}</span>
                                <span className='text-xs text-muted truncate'>
                                {res.type === 'file' ? 'Uploaded file · Click to download' : res.url}
                                </span>
                            </div>

                            </a>

                            <button
                                className='p-1 md:p-2 rounded-lg text-[#B84A39] bg-hover hover:bg-[#F5E0DC] dark:hover:text-[#E88B7A] dark:hover:bg-[#3A1F1B] border border-transparent hover:border-[#E8B4AA] dark:hover:border-[#6E342C] cursor-pointer transition-colors shrink-0 ml-4'
                                onClick={() => props.onDeleteResource(skill.id, res.id)}
                                >
                                <Trash2 size={20} strokeWidth={3} />
                            </button>
                        </div>
                        ))}

                </div>
            )}

        </div>

    </div>
  )
}

export default SkillDetail
