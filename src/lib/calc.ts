import { assert, range } from 'es-toolkit'

/**
 * Return an array of tuples `[year, salary]` instead of a Map,
 * using `Array.map` rather than a `for…of` loop.
 */
export function getSalaryPerYears(
  salaryNow: number,
  startJobYear: number,
  endJobYear: number,
  increaseRate = 0.04,
): [number, number][] {
  assert(startJobYear <= endJobYear, 'invalid range')

  const nowYear = new Date().getFullYear()

  const result: [number, number][] = range(startJobYear, endJobYear + 1).map((year): [number, number] => {
    const yearsDiff = Math.abs(nowYear - year)
    const factor = (1 + increaseRate) ** yearsDiff
    const inferred
      = year === nowYear
        ? salaryNow
        : year < nowYear
          ? salaryNow / factor
          : salaryNow * factor

    return [year, Math.round(inferred)]
  })

  if (nowYear < startJobYear || nowYear > endJobYear) {
    result.push([nowYear, salaryNow])
  }

  return result
}
