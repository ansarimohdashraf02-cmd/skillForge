export function toLocalDateStr(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getStartOfWeek(date = new Date()) {
  const dayOfWeek = date.getDay() // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(date)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(date.getDate() + diffToMonday)
  return monday
}

export function isThisWeek(dateStr) {
  const monday = getStartOfWeek()
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)

  const sessionDate = new Date(dateStr + 'T00:00:00')
  return sessionDate >= monday && sessionDate <= sunday
}

export function getCompletedDaysThisWeek(sessions) {
  const monday = getStartOfWeek()

  return Array.from({ length: 7 }, (_, index) => {
    const targetDate = new Date(monday)
    targetDate.setDate(monday.getDate() + index)
    const targetStr = toLocalDateStr(targetDate)
    return sessions.some((session) => session.date === targetStr)
  })
}

export function getStreak(skills) {
  const sessionDates = new Set(
    skills.flatMap((skill) => skill.sessions.map((s) => s.date))
  )

  if (sessionDates.size === 0) return 0

  let streak = 0
  const checkDate = new Date()

  if (!sessionDates.has(toLocalDateStr(checkDate))) {
    checkDate.setDate(checkDate.getDate() - 1)
  }

  while (sessionDates.has(toLocalDateStr(checkDate))) {
    streak++
    checkDate.setDate(checkDate.getDate() - 1)
  }

  return streak
}