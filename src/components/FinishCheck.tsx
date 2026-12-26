import { useEffect, useRef, useState } from 'react'
import { NumberField } from '@/components/NumberField'
import type { CostSplit } from '@/lib/cost-split'
import { parseNumber } from '@/lib/dishes-types'
import type { PostedCosts } from '@/lib/orders-types'
import { costLabels, type CostSide } from '@/lib/shops-types'

type Props = {
  personal: boolean
  missed: { shop: string; names: string[] }[]
  noReceipts: string[]
  emptyReceipts: string[]
  split: CostSplit
  current: Record<CostSide, number | null>
  posted: PostedCosts
  money: (value: number) => string
  onFinish: (costs: PostedCosts) => void
  onCancel: () => void
}

const sides: CostSide[] = ['cost', 'dishware']

export function FinishCheck({ personal, missed, noReceipts, emptyReceipts, split, current, posted, money, onFinish, onCancel }: Props) {
  const [choice, setChoice] = useState<Partial<Record<CostSide, boolean>>>({})
  const [manualCost, setManualCost] = useState<number | null>(null)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    panel.current?.scrollIntoView({ block: 'start' })
  }, [])
  const total = Math.round((split.sums.cost + split.sums.dishware) * 100) / 100
  const cost = manualCost === null ? split.sums.cost : Math.min(manualCost, total)
  const sums: Record<CostSide, number> = { cost, dishware: Math.round((total - cost) * 100) / 100 }
  const shownSides = sides.filter(side => total > 0 || (current[side] !== null && current[side] !== 0 && current[side] === posted[side]))
  const free = (side: CostSide) => current[side] === null || current[side] === sums[side] || current[side] === posted[side]
  const chosen = (side: CostSide) => personal || (choice[side] ?? free(side))
  const labels: Record<CostSide, string> = personal ? { cost: 'Продукты', dishware: 'Посуда' } : costLabels
  const missedCount = missed.reduce((sum, entry) => sum + entry.names.length, 0)
  const clean = missedCount === 0 && noReceipts.length === 0 && emptyReceipts.length === 0 && split.unpriced.length === 0 && split.over.length === 0

  function correct(side: CostSide, text: string) {
    const value = Math.max(0, parseNumber(text) ?? 0)
    setManualCost(Math.round((side === 'cost' ? Math.min(value, total) : Math.max(0, total - value)) * 100) / 100)
  }

  function hint(side: CostSide) {
    const parts = manualCost === null ? split.parts[side].map(part => `${part.shop} ${money(part.sum)}`).join(', ') : 'исправлено вручную'
    const before = current[side]
    const change = !personal && before !== null && before !== sums[side] ? `Сейчас в заявке ${money(before)}${chosen(side) ? ', будет заменено' : ', останется как есть'}` : ''
    return [parts, change].filter(Boolean).join('. ')
  }

  function finish() {
    const result: PostedCosts = {}
    for (const side of shownSides) if (chosen(side) && (sums[side] > 0 || current[side] !== null)) result[side] = sums[side]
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
      {split.unpriced.length > 0 && (
        <div className="finish-warn">
          <strong>Нет цены, категория посчитается неточно</strong>
          {split.unpriced.map(entry => <p key={entry.shop}>{entry.shop}: {entry.names.join(', ')}. Без цены попадёт в категорию «{labels[entry.main]}».</p>)}
        </div>
      )}
      {split.over.length > 0 && (
        <div className="finish-warn">
          <strong>Проверьте цены или чеки</strong>
          {split.over.map(entry => <p key={entry.shop}>{entry.shop}: товары второй категории стоят {money(entry.other)}, а по чекам всего {money(entry.receipts)}.</p>)}
        </div>
      )}
      {shownSides.length > 0 && (
        <fieldset>
          <legend>{personal ? 'Расходы по категориям' : 'Записать в расходы заявки'}</legend>
          {shownSides.map(side => (
            <div className="finish-cost" key={side}>
              <label>
                {!personal && <input type="checkbox" checked={chosen(side)} onChange={event => setChoice({ ...choice, [side]: event.target.checked })} />}
                <span>
                  <b>{labels[side]}</b>
                  <small>{hint(side)}</small>
                </span>
              </label>
              <NumberField value={String(sums[side]).replace('.', ',')} label={`${labels[side]}, ₪`} placeholder="₪" disabled={total === 0} onText={text => correct(side, text)} />
            </div>
          ))}
          {total > 0 && <p className="finish-note">Всего по чекам {money(total)}. Если исправить одну сумму, вторая пересчитается.</p>}
        </fieldset>
      )}
      {shownSides.length === 0 && <p>{personal ? 'Сумм по чекам нет.' : 'Сумм по чекам нет, расходы заявки не изменятся.'}</p>}
      <div className="shop-actions">
        <button type="button" className="ord-save" onClick={finish}>{clean ? 'Завершить' : 'Всё равно завершить'}</button>
        <button type="button" className="ord-secondary" onClick={onCancel}>Отмена</button>
      </div>
    </section>
  )
}
