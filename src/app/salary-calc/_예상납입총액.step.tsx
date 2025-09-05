import { FormatOptions, numToKorean } from 'num-to-korean'
import { Scaffold } from '@/components/layout'
import { Legend } from '@/components/toss-ui'
import { Button } from '@/components/ui'

export interface ExpectedDepositStepProps {
  // Map<년도, 연봉(단위: 1만)(예: 5300만원=5300, 1억=10_000)>
  salaryByYear: Map<number, number>
  onNext: () => void
}

export function ExpectedDepositStep({ salaryByYear, onNext }: ExpectedDepositStepProps) {
  const 누적납입액 = 30_000
  const 총납입액 = 50_000

  return (
    <Scaffold
      bottom={(
        <Button
          onClick={onNext}
          type="button"
          size="cta"
        >
          다음
        </Button>
      )}
    >
      <main className="p-5">
        <Legend
          icon="📊"
          className="mt-10"
          title="연도별로 냈던 비율이 달라요\n연금개혁을 여러 번 거쳤어요"
        />
        <div className="mt-10">
          <table>
            <thead>
              <tr>
                <th>적용 연도</th>
                <th>보험료율</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1988 – 1992</td>
                <td>3%</td>
              </tr>
              <tr>
                <td>1993 – 1997</td>
                <td>6%</td>
              </tr>
              <tr>
                <td>1998 – 2025</td>
                <td>9%</td>
              </tr>
              <tr>
                <td>2026 – 2033</td>
                <td>0.5%p씩 인상, 최종 13%</td>
              </tr>
            </tbody>
          </table>

        </div>
        <div className="mt-10">
          <p>
            {`지금까지 ${numToKorean(누적납입액 * 10_000, FormatOptions.MIXED)}원 냈어요.\n총 ${numToKorean(총납입액 * 10_000, FormatOptions.MIXED)}원 내게 돼요.`}
          </p>
          개발중!
        </div>
      </main>
    </Scaffold>
  )
}
