import React from 'react'
import { isThisWeek, toLocalDateStr, getStartOfWeek} from '../utils/dateUtils'
import {Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Pie, PieChart, Cell, AreaChart, Area} from 'recharts'
import { Percent } from 'lucide-react'


const Analytics = (props) => {

  const skills=props.skills

  if (skills.length === 0) {
    return (
      <div className='w-full lg:w-[80%] bg-page flex flex-col items-center justify-center min-h-screen px-16 py-8 text-center'>
        <h2 className='text-2xl font-serif font-bold text-main mb-2'>No skills yet</h2>
        <p className='text-sm text-muted max-w-md'>
          Add your first skill from the Dashboard to start tracking your practice hours, weekly targets, and progress charts.
        </p>
      </div>
    )
  }

  // 2. Skills exist, but zero sessions logged across all of them
  const hasAnySessions = skills.some((skill) => (skill.sessions || []).length > 0)

  if (!hasAnySessions) {
    return (
      <div className='w-full lg:w-[80%] bg-page flex flex-col items-center justify-center min-h-screen px-16 py-8 text-center'>
        <h2 className='text-2xl font-serif font-bold text-main mb-2'>No practice sessions logged</h2>
        <p className='text-sm text-muted max-w-md'>
          You have {skills.length} {skills.length === 1 ? 'skill' : 'skills'} ready to go. Log your first session to unlock your analytics and charts.
        </p>
      </div>
    )
  }

  const allTimeLogged = skills.reduce((total, skill) => {
    const skillHours = (skill.sessions || []).reduce((sum, session) => {
      return sum + Number(session.hours || 0)
    }, 0)

    return total + skillHours
  }, 0)

  const today = new Date()

  const earliestDate = skills.length > 0
    ? new Date(
        skills.reduce((min, skill) => {
          return skill.createdAt < min ? skill.createdAt : min
        }, skills[0].createdAt)
      )
    : today

  const diffInMs = today - earliestDate
  const totalDays = Math.max(1, Math.floor(diffInMs / (1000 * 60 * 60 * 24)))
  const avgPerDay = (allTimeLogged / totalDays).toFixed(1)

  const topSkill =
    skills.length > 0
      ? skills.reduce(
          (top, skill) => {
            const skillHours = (skill.sessions || []).reduce((sum, session) => {
              return sum + Number(session.hours || 0)
            }, 0)

            return skillHours > top.hours ? { name: skill.name, hours: skillHours } : top
          },
          { name: 'No skill logged', hours: 0 }
        )
      : { name: 'No skill logged', hours: 0 }
  
  const totalWeeklyTarget = skills.reduce((sum, skill) => {
    return sum + Number(skill.weeklyTarget || 0)
  }, 0)   

  const weeklyDone = skills.reduce((total, skill) => {
    const skillWeekHours = (skill.sessions || [])
      .filter((session) => isThisWeek(session.date))
      .reduce((sum, session) => sum + Number(session.hours || 0), 0)

    return total + skillWeekHours
  }, 0)

  const goalsMet = props.skills.filter((skill) => {
    const logged = skill.sessions
      .filter((s) => isThisWeek(s.date))
      .reduce((sum, s) => sum + Number(s.hours || 0), 0)
    return logged >= Number(skill.weeklyTarget || 0)
  }).length


  //preparing data for bar chart
  const firstDate = new Date(today)
  firstDate.setDate(today.getDate() - 6)

  const barChartData = []

  for(let i=0;i<7;i++){

    const currentDate=new Date(firstDate)
    currentDate.setDate(firstDate.getDate() + i)

    const dateKey = toLocalDateStr(currentDate)

    const dateLabel = currentDate.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short'
    })

    const dailyHours=skills.reduce((sum,skill)=>{
      const skillTotal=(skill.sessions || []).reduce((TotalSessionsHour,session)=>{
        if(session.date===dateKey){
          return TotalSessionsHour + Number(session.hours)
        }
        return TotalSessionsHour
      },0)
      return sum + skillTotal
    },0)

    barChartData.push({
      date:dateLabel,
      hours:Number(dailyHours.toFixed(1))
    })

  }

  //Donut PieChart Data
  const DONUT_COLORS = [
    '#C86D51', // 1. Terracotta (primary)
    '#D9A773', // 2. Warm sand
    '#8FA69A', // 3. Sage gray
    '#4A4540', // 4. Dark charcoal
    '#B88B7D', // 5. Muted rose clay
    '#6E8292', // 6. Slate blue-gray
    '#C9B29B', // 7. Taupe
    '#7D8C71', // 8. Olive moss
    '#A66E5E', // 9. Burnt sienna
    '#5C6B73', // 10. Steel gray
    '#A8A29E', // 11. Warm gray (Others)
  ]

  let donutChartData=[]

  for(let i=0;i<skills.length;i++){

    const skill=skills[i]
    const totalHours=(skill.sessions || []).reduce((sum,session)=>{
      return sum + Number(session.hours)
    },0)

    donutChartData.push({
      name:skill.name,
      hours:Number(totalHours.toFixed(1))
    })
  }

  const activeDonutData = donutChartData.filter((s) => s.hours > 0)
  const zeroHourSkills = donutChartData.filter((s) => s.hours === 0)
  const sortedData=[...activeDonutData].sort((a, b) => b.hours - a.hours)
  const maxSlices=10

  if (sortedData.length > maxSlices) {
    const topSkills = sortedData.slice(0, maxSlices)
    const remainingSkills = sortedData.slice(maxSlices)

    const othersHours = remainingSkills.reduce((sum, skill) => {
      return sum + skill.hours
    }, 0)

    donutChartData = [
      ...topSkills,
      {
        name: 'Others',
        hours: Number(othersHours.toFixed(1))
      }
    ]
  }
  else {
    donutChartData = sortedData
  }

  //AreaChart Data

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit'
    })
  }

  const areaChartData = []

  // Find Monday of the current week
  const currentWeekStart = getStartOfWeek(today)

  // Generate the last 6 weeks
  for (let i = 5; i >= 0; i--) {

    const weekStart = new Date(currentWeekStart)

    weekStart.setDate(currentWeekStart.getDate() - i * 7)

    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)

    const startKey = toLocalDateStr(weekStart)
    const endKey = toLocalDateStr(weekEnd)

    const totalHours = skills.reduce((sum, skill) => {

      const weeklyHours = skill.sessions.reduce((sessionTotal, session) => {

        if (session.date >= startKey && session.date <= endKey) {
          return sessionTotal + Number(session.hours)
        }

        return sessionTotal

      }, 0)

      return sum + weeklyHours

    }, 0)

    const weekLabel = `${formatDate(weekStart)} - ${formatDate(weekEnd)}`

    areaChartData.push({
      week: weekLabel,
      hours: Number(totalHours.toFixed(1))
    })
  }

  //milestone data

  let milestoneData=[]
  let skillWithNoMilestones=[]

  for(let i=0;i<skills.length;i++){

    let skill=skills[i]

    if(skill.milestones.length===0){
      skillWithNoMilestones.push(skill)
      continue
    }

    let completedMilestones=skill.milestones.reduce((sum,milestone)=>{
      if(milestone.completed===true){
        return sum+1
      }
      else{
        return sum
      }
    },0)

    let incompletedMilestones=skill.milestones.length-completedMilestones

    milestoneData.push({
      name:skill.name,
      completed:completedMilestones,
      incompleted:incompletedMilestones,
      total:(completedMilestones+incompletedMilestones),
      percent:Math.round((completedMilestones/(completedMilestones+incompletedMilestones))*100),
    })
  }



  return (
    <div className='w-full lg:w-[80%] bg-page flex flex-col h-screen overflow-y-auto custom-scrollbar px-2  md:px-8 lg:px-16 py-4 md:py-8'>

      <div className='flex flex-col gap-1'>
        <h1 className='text-3xl font-serif font-bold text-main'>Analytics</h1>
        <p className='text-sm text-muted'>Track your progress, practice trends; and completion rates</p>
      </div>

      <div className='grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 mt-4 md:mt-6'>
        {/* Total Practice */}
        <div className='bg-card border border-subtle rounded-xl p-4 flex flex-col gap-1'>
          <span className='text-xs font-semibold text-muted uppercase'>Total Practice</span>
          <h2 className='text-xl md:text-2xl font-bold text-main'>{allTimeLogged.toFixed(1)} hrs</h2>
          <p className='text-xs text-muted'>All-time practice logged</p>
        </div>

        {/* Avg Per Day */}
        <div className='bg-card border border-subtle rounded-xl p-4 flex flex-col gap-1'>
          <span className='text-xs font-semibold text-muted uppercase'>Avg Daily Practice</span>
          <h2 className='text-xl md:text-2xl font-bold text-main'>{avgPerDay} hrs/day</h2>
          <p className='text-xs text-muted'>Across {totalDays} days</p>
        </div>

        {/* Top Skill */}
        <div className='bg-card border border-subtle rounded-xl p-4 flex flex-col gap-1'>
          <span className='text-xs font-semibold text-muted uppercase'>Top Skill</span>
          <h2 className='text-xl md:text-2xl font-bold text-main truncate'>{topSkill.name}</h2>
          <p className='text-xs text-muted'>
            {topSkill.hours.toFixed(1)} hrs logged
            {allTimeLogged > 0 ? ` (${Math.round((topSkill.hours / allTimeLogged) * 100)}%)` : ''}
          </p>
        </div>

        {/* Weekly Target */}
        <div className='bg-card border border-subtle rounded-xl p-4 flex flex-col gap-1'>
          <span className='text-xs font-semibold text-muted uppercase'>Weekly Target</span>
          <h2 className='text-xl md:text-2xl font-bold text-main'>
            {weeklyDone.toFixed(1)} / {totalWeeklyTarget} hrs
          </h2>
          <p className='text-xs text-muted'>
            {goalsMet} of {props.skills.length} weekly {props.skills.length>1? 'targets' : 'target'} met
          </p>
        </div>

      </div>

      <div className='flex flex-col mt-6 gap-4 pb-8'>

        <div className='w-full rounded-2xl bg-card p-3 min-h-40'>

          <h2 className='text-main text-sm font-bold'>Hours by Day</h2>
          <h3 className='text-muted text-xs font-bold'>Last 7 days</h3>

          <div className='mt-4 w-full h-64'>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 20, right: 20, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="date" tick={{ fill: 'var(--color-muted)', fontSize: 12 }} axisLine={false} tickLine={false} angle={-30} interval={0} textAnchor="end" dy={12} height={50}/>
                <YAxis tick={{ fill: 'var(--color-muted)', fontSize: 12 }} axisLine={false} tickLine={false} unit="h"/>
                <Tooltip
                  cursor={{ fill: 'var(--color-terracotta-soft)', opacity: 0.4 }}
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    borderColor: 'var(--color-subtle)',
                    borderRadius: '0.75rem',
                    color: 'var(--color-main)'
                  }}
                />
                <Bar dataKey="hours" fill="var(--color-terracotta)" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

        <div className='w-full rounded-2xl bg-card p-3 min-h-40'>

          <h2 className='text-main text-sm font-bold'>Time by Skill</h2>
          <h3 className='text-muted text-xs font-bold'>All time practice Distribution</h3>

          <div className='flex flex-col justify-center items-center gap-10 mt-4 w-full p-4'>

              <div className='flex justify-center items-center gap-4 h-64 w-full' >  
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutChartData} dataKey="hours" nameKey='name' cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} stroke="none">
                    {donutChartData.map((entry, index) => (
                    <Cell key={entry.name} fill={DONUT_COLORS[index]} />
                  ))}
                  </Pie>
                  
                  <Tooltip
                    formatter={(value) => [`${value} hrs`, 'Logged']}
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: 'var(--color-subtle)',
                      borderRadius: '0.75rem',
                      color: 'var(--color-main)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className='flex flex-col gap-2'>

                {donutChartData.map((entry,i)=>(
                  <div key={entry.name} className='flex gap-1 items-center'>
                    <div className='w-2.5 h-2.5 rounded-full shrink-0'
                      style={{ backgroundColor: DONUT_COLORS[i] }}></div>
                    <h5>{entry.name}</h5>
                  </div>
                ))}

              </div>
              </div> 
              
              {zeroHourSkills.length > 0 && (
                <div className='w-full mt-5 pt-3 border-t border-subtle flex flex-wrap items-center gap-2'>
                  <span className='text-xs font-semibold text-muted'>No hours logged yet:</span>
                  {zeroHourSkills.map((s) => (
                    <span
                      key={s.name}
                      className='text-xs text-muted bg-page border border-subtle px-2.5 py-1 rounded-full'
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              )}              

          </div>

        </div>

        <div className='w-full rounded-2xl bg-card p-3 min-h-40'>

          <h2 className='text-main text-sm font-bold'>Weekly Progress Trend</h2>
          <h3 className='text-muted text-xs font-bold'>Practice hours across last six weeks</h3>

          <div className='w-full h-64 mt-4'>

              <ResponsiveContainer width="100%" height="100%">

                <AreaChart data={areaChartData} margin={{ top: 20, right: 35, left: 0, bottom: 45 }}>

                  <defs>
                    <linearGradient id="weeklyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="var(--color-terracotta)"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--color-terracotta)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <Area dataKey="hours" stroke='var(--color-terracotta)' type="monotone" strokeWidth={2} fill="url(#weeklyGradient)" dot={{ r: 3, fill: 'var(--color-terracotta)' }} activeDot={{ r: 5 }}/>

                  <XAxis dataKey="week" tick={{ fill: 'var(--color-muted)', fontSize: 10 }} axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor='end' dy={12} height={50} />

                  <YAxis dataKey="hours" tick={{ fill: 'var(--color-muted)', fontSize: 12 }} axisLine={false} tickLine={false} unit='h' />
                  
                  <CartesianGrid vertical={false} stroke="var(--color-subtle)" strokeDasharray="3 3"/>

                  <Tooltip
                    cursor={{ fill: 'var(--color-terracotta-soft)', opacity: 0.4 }}
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: 'var(--color-subtle)',
                      borderRadius: '0.75rem',
                      color: 'var(--color-main)'
                    }}
                    formatter={(value) => [`${value} hrs`, 'Practice']}
                  />

                </AreaChart>

              </ResponsiveContainer>

          </div>

        </div>

        <div className='w-full rounded-2xl bg-card p-3 min-h-40'>

          <h2 className='text-main text-sm font-bold'>Skill completion</h2>
          <h3 className='text-muted text-xs font-bold'>All time milestone completion</h3>

          <div className='mt-4 flex flex-col gap-4'>
              {milestoneData.map((skill) => (
                <div key={skill.name} className='flex flex-col gap-1.5'>
                  {/* Top row: Skill name + fraction + percent */}
                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-main font-medium truncate'>{skill.name}</span>
                    <span className='text-xs text-muted shrink-0'>
                      {skill.completed}/{skill.total} milestones · {skill.percent}%
                    </span>
                  </div>

                  {/* Progress bar track */}
                  <div className='w-full h-2.5 bg-page rounded-full overflow-hidden border border-subtle'>
                    <div
                      className='h-full bg-terracotta rounded-full transition-all duration-300'
                      style={{ width: `${skill.percent}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>

          {/* Separate bottom row for skills with no milestones */}
          {skillWithNoMilestones.length > 0 && (
            <div className='mt-5 pt-3 border-t border-subtle flex flex-wrap items-center gap-2'>
              <span className='text-xs font-semibold text-muted'>No milestones added yet:</span>
              {skillWithNoMilestones.map((s) => (
                <span
                  key={s.name}
                  className='text-xs text-muted bg-page border border-subtle px-2.5 py-1 rounded-full'
                >
                  {s.name}
                </span>
              ))}
            </div>
          )}

        </div>

      </div>
      
    </div>
  )

}

export default Analytics
