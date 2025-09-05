'use client'
import { getYear } from 'date-fns'
import { clamp } from 'es-toolkit'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Scaffold } from '@/components/layout'
import { Legend } from '@/components/toss-ui'
import { Button, Checkbox, Input, Label } from '@/components/ui'

export interface EndYearStepProps {
  startYear: number
  onNext: (value: { birthYear: number, endJobYear: number }) => void
}

interface FormValues {
  birthYear?: number
  endJobYear?: number
}

export function EndYearStep({ onNext, startYear }: EndYearStepProps) {
  const [isRetirement, setIsRetirement] = useState<boolean>(true)
  const {
    register,
    watch,
    setValue,
    resetField,
    formState: { errors, isSubmitting, isValid },
    trigger,
    handleSubmit,
  } = useForm<FormValues>({
    defaultValues: {},
  })

  const birthYear = watch('birthYear')
  const endJobYear = watch('endJobYear')

  useEffect(() => {
    if (isRetirement) {
      if (typeof birthYear === 'number' && birthYear > 1900) {
        setValue('endJobYear', birthYear + 60)
        trigger().then()
      }
      else {
        resetField('endJobYear')
      }
    }
  }, [birthYear, isRetirement, resetField, setValue, trigger])

  const onSubmit = ({ birthYear, endJobYear }: FormValues) => {
    if (!birthYear || !endJobYear)
      return
    onNext({
      birthYear,
      endJobYear: clamp(endJobYear, startYear, startYear + 68),
    })
  }

  return (
    <Scaffold
      bottom={(
        <Button disabled={isSubmitting || !isValid} type="submit" form="salary-calc-startdate" size="cta">
          다음
        </Button>
      )}
    >
      <main className="p-5">
        <Legend className="mt-10" title="출생 년도와\n퇴직 시점을 알려주세요" />
        <form id="salary-calc-startdate" className="mt-10" onSubmit={handleSubmit(onSubmit)}>
          {/* <Controller */}
          {/*  control={control} */}
          {/*  render={({ field }) => ( */}
          {/*    <RadioGroup */}
          {/*      {...field} */}
          {/*      aria-label="Start Date" */}
          {/*      className="grid grid-cols-2 space-x-2" */}
          {/*    > */}
          {/*      {plans.map(plan => ( */}
          {/*        <Radio */}
          {/*          key={plan} */}
          {/*          value={plan} */}
          {/*          className={cn(` */}
          {/*            group relative flex cursor-pointer flex-col items-center */}
          {/*            rounded-lg border border-gray-200 p-2.5 text-center */}
          {/*            font-semibold text-gray-600 transition outline-none */}
          {/*          `, ` */}
          {/*            data-checked:border-ring data-checked:text-ring */}
          {/*            data-checked:ring-1 data-checked:ring-ring/50 */}
          {/*          `)} */}
          {/*        > */}
          {/*          {plan} */}
          {/*        </Radio> */}
          {/*      ))} */}
          {/*    </RadioGroup> */}
          {/*  )} */}
          {/*  name="plan" */}
          {/* /> */}
          <div className="mt-8 w-full max-w-xs space-y-2">
            <Label htmlFor="출생년도">출생년도</Label>
            <div className="flex flex-row items-center gap-3">
              <Input
                className="text-right text-lg"
                {...register('birthYear', {
                  required: true,
                  valueAsNumber: true,
                  min: { value: 1900, message: '1900 이상의 값을 입력해주세요' },
                  max: { value: startYear, message: `일을 시작한 날짜보다 작은 값을 입력해주세요` },
                })}
                id="출생년도"
                type="number"
                placeholder="태어난 연도를 입력해주세요. (예: 1998)"
              />
              <Label className="text-lg" htmlFor="출생년도">
                년
              </Label>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-4">
            <div className="w-full max-w-xs space-y-2">
              <Label htmlFor="퇴직년도">퇴직년도</Label>
              <div className="flex flex-row items-center gap-3">
                <Input
                  disabled={isRetirement}
                  className="text-right text-lg"
                  {...register('endJobYear', {
                    required: true,
                    valueAsNumber: true,
                    min: { value: startYear, message: '일을 시작한 날짜보다 큰 값을 입력해주세요' },
                    max: { value: getYear(new Date()) + 100, message: `${getYear(new Date()) + 100} 이하의 값을 입력해주세요` },
                  })}
                  id="퇴직년도"
                  type="number"
                  placeholder="퇴직 예정 연도를 입력해주세요. (예: 2060)"
                />
                <Label className="text-lg" htmlFor="퇴직년도">
                  년
                </Label>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end pr-4">
              <Checkbox onCheckedChange={checked => setIsRetirement(!!checked)} checked={isRetirement} id="정년퇴직" />
              <Label htmlFor="정년퇴직">정년퇴직 기준 자동계산</Label>
            </div>
            {
              ((endJobYear ?? 0) > ((birthYear ?? 0) + 68))
              && (
                <p className="my-2 text-right text-sm font-medium text-gray-600">
                  만 68세부터 연금을 받게 돼요.
                  <br />
                  <strong>{(birthYear ?? 0) + 68}</strong>
                  년에 퇴직하는 것으로 가정할게요.
                </p>
              )
            }
          </div>
          {errors.endJobYear && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {errors.endJobYear.message}
            </p>
          )}
        </form>
      </main>
    </Scaffold>
  )
}
