import { clamp } from 'es-toolkit'
import { FormatOptions, numToKorean } from 'num-to-korean'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { Scaffold } from '@/components/layout'
import { Legend } from '@/components/toss-ui'
import { Button, Input, Label } from '@/components/ui'
import { cn } from '@/lib'
import { getSalaryPerYears } from '@/lib/calc'

interface FormValues {
  increaseRatePercent?: number
}

const MIN_INCREASE_RATE_PERCENT = -50
const MAX_INCREASE_RATE_PERCENT = 50

function Row({ year, salary, important }: { year: number, salary: number, important?: boolean }) {
  return (
    <div
      className="flex flex-row items-center justify-between text-gray-600"
      key={year}
    >
      <span
        className={cn(important && 'font-semibold text-gray-800 underline')}
      >
        {year}
        년
      </span>
      <span
        className={cn(
          'text-right',
          important && `font-semibold text-gray-800 underline`,
        )}
      >
        {numToKorean((salary ?? 0) * 10_000, FormatOptions.MIXED)}
        {' '}
        원
      </span>
    </div>
  )
}

function Dots() {
  return <div className="py-2 text-center">⋯</div>
}

export function InferredEveryYearSalaryStep({
  base: { salaryNow, startJobYear, endJobYear },
  onNext,
}: {
  base: { salaryNow: number, startJobYear: number, endJobYear: number }
  onNext: (increaseRate: number) => void
}) {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isValid },
    setValue,
    watch,
  } = useForm<FormValues>({ defaultValues: { increaseRatePercent: 4.5 } })

  const nowYear = new Date().getFullYear()

  const increaseRatePercent = watch('increaseRatePercent')

  useEffect(() => {
    if (increaseRatePercent && (increaseRatePercent < MIN_INCREASE_RATE_PERCENT || increaseRatePercent > MAX_INCREASE_RATE_PERCENT)) {
      setValue('increaseRatePercent', clamp((increaseRatePercent || 0), MIN_INCREASE_RATE_PERCENT, MAX_INCREASE_RATE_PERCENT))
    }
  }, [increaseRatePercent, setValue])

  const salaryPerYears = useMemo(() => new Map(getSalaryPerYears(
    salaryNow,
    startJobYear,
    endJobYear,
    clamp((increaseRatePercent || 0), MIN_INCREASE_RATE_PERCENT, MAX_INCREASE_RATE_PERCENT) * 0.01,
  )), [endJobYear, increaseRatePercent, salaryNow, startJobYear])

  const onSubmit = ({ increaseRatePercent }: FormValues) => {
    return onNext((increaseRatePercent ?? 0) * 0.01)
  }

  return (
    <Scaffold
      bottom={(
        <Button type="submit" disabled={isSubmitting || !isValid} size="cta" form="salary-per-years">
          다음
        </Button>
      )}
    >
      <main className="flex flex-col p-5">
        <Legend icon="📈" title="매 해 연봉을 예측해봤어요" description="연봉 상승률을 수정하거나 계속 진행할 수 있어요\n2~7% 정도가 현실적이에요 (물가상승률 포함)" />
        <form
          onSubmit={handleSubmit(onSubmit)}
          id="salary-per-years"
          className="mt-10"
        >
          <div className="flex flex-row items-center gap-3">
            <Label className="shrink-0 text-lg" htmlFor="increaseRatePercent">
              연봉 상승률
            </Label>
            <Input
              className="w-14 text-right text-lg"
              {...register('increaseRatePercent', {
                required: true,
                valueAsNumber: true,
                min: { value: -10, message: '-10 이상의 값을 입력해주세요' },
                max: { value: 10, message: `10 이하의 값을 입력해주세요` },
              })}
              id="increaseRatePercent"
              type="number"
              step="0.01"
              placeholder="4"
            />
            <Label className="text-lg" htmlFor="increaseRatePercent">
              %
            </Label>
          </div>
          <div className={`
            mt-10 flex flex-col gap-y-2 rounded-lg bg-gray-100 p-5 text-xs
          `}
          >
            <Row year={startJobYear} salary={salaryPerYears.get(startJobYear) ?? 0} important />
            <Row year={startJobYear + 1} salary={salaryPerYears.get(startJobYear + 1) ?? 0} />
            <Row year={startJobYear + 2} salary={salaryPerYears.get(startJobYear + 2) ?? 0} />
            <Dots />
            <Row year={nowYear - 1} salary={salaryPerYears.get(nowYear - 1) ?? 0} />
            <Row year={nowYear} salary={salaryPerYears.get(nowYear) ?? 0} important />
            <Row year={nowYear + 1} salary={salaryPerYears.get(nowYear + 1) ?? 0} />
            <Dots />
            <Row year={endJobYear - 2} salary={salaryPerYears.get(endJobYear - 2) ?? 0} />
            <Row year={endJobYear - 1} salary={salaryPerYears.get(endJobYear - 1) ?? 0} />
            <Row year={endJobYear} salary={salaryPerYears.get(endJobYear) ?? 0} important />
          </div>
        </form>
      </main>
    </Scaffold>
  )
}
