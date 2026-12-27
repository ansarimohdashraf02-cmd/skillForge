import React,{useState,useEffect} from 'react'
import { Sprout,Moon,Sun,House,ChartNoAxesColumnIncreasing,Plus,Menu,X } from 'lucide-react'
import {NavLink} from 'react-router-dom'

const Sidebar = (props) => {
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')
    const [isNavbarOpen,setIsNavbarOpen]=useState(false)

    useEffect(() => {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark')
    } else {
        document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('theme', theme)
    }, [theme])
  return (
    
        <div className="relative w-full lg:w-[20%] h-auto lg:h-full flex flex-col items-center bg-card border-b lg:border-r lg:border-b-0 border-subtle p-2 lg:overflow-hidden">

            <div className="w-full h-auto lg:h-[10%] flex justify-between items-center lg:border-b border-subtle p-1 lg:pb-0">

                <button className='p-1 border border-subtle lg:hidden bg-hover rounded-lg hover:bg-hover/80 cursor-pointer transition-all' 
                onClick={()=>setIsNavbarOpen(!isNavbarOpen)}>
                    {isNavbarOpen? <X size={24} strokeWidth={3}/> : <Menu size={24} strokeWidth={3}/>}
                </button>

                <div className='flex items-center gap-1 shrink-0'>
                    <Sprout size={24} strokeWidth={3} />
                    <h1 className="text-3xl font-serif font-bold translate-y-1">SkillForge</h1>
                </div>

                <div className="flex  items-center gap-2 bg-hover border border-subtle rounded-lg p-1">

                    <button className={`h-full p-1 cursor-pointer rounded-lg text-muted ${
                    theme === 'light' ? 'bg-[#8C8278]/20 text-main' : 'text-muted hover:text-main'
                    }`}
                    onClick={() => setTheme('light')}><Sun strokeWidth={2.5} /></button>

                    <button className={`h-full p-1 cursor-pointer rounded-lg text-muted ${
                    theme === 'dark' ? 'bg-[#8C8278]/20 text-main' : 'text-muted hover:text-main'
                    }`}
                    onClick={() => setTheme('dark')}><Moon strokeWidth={2.5} /></button>

                </div>

            </div>

            <div className={`absolute top-full left-0 w-full bg-card border-b border-subtle shadow-md z-50 flex flex-col origin-top transition-all duration-200 ease-out ${
                    isNavbarOpen
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 -translate-y-2 pointer-events-none'
                } lg:static lg:flex lg:flex-1 lg:min-h-0 lg:w-full lg:opacity-100 lg:translate-y-0 lg:pointer-events-auto lg:shadow-none lg:border-b-0`}
            >
            <div className="w-full h-[20%]  flex flex-col border-b border-subtle items-center gap-2 p-4">

                    <NavLink to="/" className={({ isActive }) =>
                        `w-[80%] h-12 text-lg font-bold flex items-center justify-center gap-2 rounded-lg cursor-pointer transition-colors ${
                        isActive ? 'bg-hover text-main'
                                : 'text-muted hover:text-main hover:bg-hover'
                            }`}
                        onClick={() => setIsNavbarOpen(false)}>
                        <House size={18} strokeWidth={3} />Dashboard
                    </NavLink>    

                    <NavLink to="/analytics" className={({ isActive }) =>
                        `w-[80%] h-12 text-lg font-bold flex items-center justify-center gap-2 rounded-lg cursor-pointer transition-colors ${
                        isActive ? 'bg-hover text-main'
                                   : 'text-muted hover:text-main hover:bg-hover'
                        }` }
                    onClick={() => setIsNavbarOpen(false)}>
                        <ChartNoAxesColumnIncreasing size={18} strokeWidth={3} />Analytics
                    </NavLink>    

            </div>

            <div className="w-full flex-1 min-h-0 flex flex-col items-start gap-2 p-4 text-muted text-sm border-b border-subtle">

                    <h2 className="font-bold">TRACKED SKILLS</h2>

                    <ul className="w-full flex-1 min-h-0 max-h-60 lg:max-h-none flex flex-col gap-1 overflow-y-auto custom-scrollbar">
                        {props.skills.map((skill) => (
                            <li key={skill.id} className="w-full" 
                            onClick={() => setIsNavbarOpen(false)}>
                                <NavLink
                                to={`/skills/${skill.id}`}
                                className={({ isActive }) =>
                                    `block w-full px-2 py-1.5 rounded-lg truncate transition-colors ${
                                    isActive
                                        ? 'bg-hover text-main font-semibold'
                                        : 'text-muted hover:text-main hover:bg-hover'
                                    }`
                                }
                                >
                                {skill.name}
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <button className={`flex items-center gap-2 font-bold hover:text-main hover:bg-hover rounded-lg p-1 cursor-pointer `} 
                    onClick={()=>{setIsNavbarOpen(false); props.onOpen()}}>
                        <Plus size={16} strokeWidth={3} /> Add Skill
                    </button>

            </div>
            </div>    

        </div>
  )
}

export default Sidebar
