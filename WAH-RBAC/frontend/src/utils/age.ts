/** Age in full years for a date such as "1998-04-12". */
export function ageFrom(birthDate: string, now: Date = new Date()): number {
  const [year, month, day] = birthDate.split('-').map(Number)
  const hadBirthday =
    now.getMonth() + 1 > month ||
    (now.getMonth() + 1 === month && now.getDate() >= day)
  return now.getFullYear() - year - (hadBirthday ? 0 : 1)
}
