'use client'
import { createFunnelSteps, useFunnel } from '@use-funnel/browser'
import { StartYearStep } from '@/app/salary-calc/_납입시작.step'
import { EndYearStep } from '@/app/salary-calc/_납입종료.step'
import { InferredEveryYearSalaryStep } from '@/app/salary-calc/_매해연봉추론.step'
import { GrossSalaryStep } from '@/app/salary-calc/_세전월급.step'
import { ExpectedDepositStep } from '@/app/salary-calc/_예상납입총액.step'
import { getSalaryPerYears } from '@/lib/calc'

interface FormState {
  salaryNow?: number
  birthYear?: number
  startJobYear?: number
  endJobYear?: number
  increaseRate?: number
}

const steps = createFunnelSteps<FormState>()
  .extends('세전월급')
  .extends('납입시작', { requiredKeys: ['salaryNow'] })
  .extends('납입종료', { requiredKeys: ['salaryNow', 'startJobYear'] })
  .extends('매해연봉추론', { requiredKeys: ['salaryNow', 'startJobYear', 'birthYear', 'endJobYear'] })
  .extends('예상납입총액', { requiredKeys: ['salaryNow', 'startJobYear', 'endJobYear', 'increaseRate'] })
  .build()

export default function SalaryCalcPage() {
  const funnel = useFunnel({
    id: SalaryCalcPage.name,
    steps,
    initial: {
      step: '세전월급',
      context: {},
    },
  })

  return (
    <>
      <funnel.Render
        세전월급={({ history }) => (
          <GrossSalaryStep onNext={salaryNow => history.push('납입시작', { salaryNow })} />
        )}
        납입시작={({ history }) => (
          <StartYearStep
            onNext={startJobYear => history.push('납입종료', { startJobYear })}
          />
        )}
        납입종료={({ context, history }) => (
          <EndYearStep
            startYear={context.startJobYear}
            onNext={values => history.push('매해연봉추론', { ...values })}
          />
        )}
        매해연봉추론={({ context, history }) => (
          <InferredEveryYearSalaryStep
            base={context}
            onNext={(increaseRate => history.push('예상납입총액', { increaseRate }))}
          />
        )}
        예상납입총액={({ context }) => (
          <ExpectedDepositStep
            onNext={() => {}}
            salaryByYear={
              new Map(getSalaryPerYears(context.salaryNow, context.startJobYear, context.endJobYear, context.increaseRate))
            }
          />
        )}
      />
    </>
  )
}
