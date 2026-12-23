import { useEffect, useRef, useState } from 'react'
import type { PostedCosts } from '@/lib/orders-types'

export type CostRow = { field: 'cost' | 'dishware'; label: string; hint: string; sum: number; current: number | null; posted?: number }

type Props = {
  missed: { shop: string; names: string[] }[]
  noReceipts: string[]
  emptyReceipts: string[]
  costs: CostRow[]
  money: (value: number) => string
  onFinish: (costs: PostedCosts) => void
  onCancel: () => void
}

function free(row: CostRow) {
  return row.current === null || row.current === row.sum || row.current === row.posted
}

export function FinishCheck({ missed, noReceipts, emptyReceipts, costs, money, onFinish, onCancel }: Props) {
  const [choice, setChoice] = useState<Partial<Record<CostRow['field'], boolean>>>({})
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    panel.current?.scrollIntoView({ block: 'start' })
  }, [])
  const chosen = (row: CostRow) => choice[row.field] ?? free(row)
  const missedCount = missed.reduce((sum, entry) => sum + entry.names.length, 0)
  const clean = missedCount === 0 && noReceipts.length === 0 && emptyReceipts.length === 0

  function finish() {
    const result: PostedCosts = {}
    for (const row of costs) if (chosen(row)) result[row.field] = row.sum
    onFinish(result)
  }

  return (
    <section ref={panel} className="finish-check" aria-label="Проверка перед завершением">
      <h2>Проверка перед завершением</h2>
      {clean && <p>Всё куплено, у чеков указаны суммы.</p>}
      {missedCount > 0 && (
        <div className="finish-warn">
          <strong>Не куплено: {missedCount}</strong>
          {missed.map(entry => <p key={entry.shop}>{entry.shop}: {entry.names.join(', ')}</p>)}
        </div>
      )}
      {noReceipts.length > 0 && <div className="finish-warn"><strong>Покупки есть, а суммы по чекам нет</strong><p>{noReceipts.join(', ')}</p></div>}
      {emptyReceipts.length > 0 && <div className="finish-warn"><strong>Чеки без суммы</strong><p>{emptyReceipts.join(', ')}</p></div>}
      {costs.length > 0 && (
        <fieldset>
          <legend>Записать в расходы заявки</legend>
          {costs.map(row => (
            <label key={row.field}>
              <input type="checkbox" checked={chosen(row)} onChange={event => setChoice({ ...choice, [row.field]: event.target.checked })} />
              <span>
                <b>{row.label}: {money(row.sum)}</b>
                <small>{row.hint}{row.current !== null && row.current !== row.sum ? `. Сейчас в заявке ${money(row.current)}${chosen(row) ? ', будет заменено' : ', останется как есть'}` : ''}</small>
              </span>
            </label>
          ))}
        </fieldset>
      )}
      {costs.length === 0 && <p>Сумм по чекам нет, расходы заявки не изменятся.</p>}
      <div className="shop-actions">
        <button type="button" className="ord-save" onClick={finish}>{clean ? 'Завершить' : 'Всё равно завершить'}</button>
        <button type="button" className="ord-secondary" onClick={onCancel}>Отмена</button>
      </div>
    </section>
  )
}
