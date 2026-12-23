import { useRef, useState } from 'react'
import { BoomPhoto } from '@/components/BoomPhoto'
import { NumberField } from '@/components/NumberField'
import { setBoomPhotoFn } from '@/lib/orders'
import type { Receipt } from '@/lib/orders-types'
import { nextReceiptNo, receiptName } from '@/lib/shop-edits'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

type Props = {
  orderId: string
  shop: string
  prefix: string
  receipts: Receipt[]
  photos: string[]
  disabled: boolean
  onChange: (receipts: Receipt[]) => void
  onSaved: (id: string) => void
  onRemoved: (id: string) => void
}

function dayOf(time: number) {
  return new Date(time).toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
}

function photoDay(id: string | undefined) {
  const time = /\d{13}/.exec(id ?? '')
  return time ? dayOf(Number(time[0])) : ''
}

export function ShopReceipts({ orderId, shop, prefix, receipts, photos, disabled, onChange, onSaved, onRemoved }: Props) {
  const [added, setAdded] = useState<{ id: string; file: File }[]>([])
  const input = useRef<HTMLInputElement>(null)
  const target = useRef<string | null>(null)

  const all = [...new Set([...photos.filter(id => id.startsWith(prefix)), ...added.map(item => item.id)])].sort()
  const loose = all.filter(id => !receipts.some(receipt => id.startsWith(`${receipt.id}-`)))
  const old = receipts.find(receipt => receipt.id.startsWith('old-'))
  const base: Receipt[] = loose.length > 0 && !old ? [{ id: 'old-0', date: '', no: 1, sum: '' }, ...receipts] : receipts
  const looseOwner = old?.id ?? 'old-0'
  const list = base.map(receipt => (receipt.id === looseOwner && !receipt.date ? { ...receipt, date: photoDay(loose[0]) } : receipt))

  function photosOf(receipt: Receipt) {
    return receipt.id === looseOwner ? loose : all.filter(id => id.startsWith(`${receipt.id}-`))
  }

  function create() {
    const now = Date.now()
    const date = dayOf(now)
    const receipt: Receipt = { id: `${prefix}${now}`, date, no: nextReceiptNo(list, date), sum: '' }
    onChange([...list, receipt])
    return receipt.id
  }

  function update(id: string, patch: Partial<Receipt>) {
    onChange(list.map(receipt => (receipt.id === id ? { ...receipt, ...patch } : receipt)))
  }

  function choose(id: string | null) {
    target.current = id
    input.current?.click()
  }

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])]
    event.target.value = ''
    if (files.length === 0) return
    const id = target.current ?? create()
    const now = Date.now()
    const start = id.startsWith('old-') ? `${prefix}${now}` : `${id}-${now.toString(36)}`
    setAdded(current => [...current, ...files.map((file, index) => ({ id: `${start}-${String(index).padStart(2, '0')}`, file }))])
  }

  function drop(id: string) {
    setAdded(current => current.filter(item => item.id !== id))
    onRemoved(id)
  }

  function remove(receipt: Receipt) {
    if (!window.confirm(`Удалить чек ${receiptName(shop, receipt)} вместе с фото?`)) return
    for (const id of photosOf(receipt)) {
      drop(id)
      void (setBoomPhotoFn as unknown as Call<{ ok: boolean }>)({ data: { id: orderId, item: id, image: null } }).catch(() => null)
    }
    onChange(list.filter(entry => entry.id !== receipt.id))
  }

  return (
    <section className="boom-receipts" aria-label="Чеки">
      <h2>Чеки</h2>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={pick} />
      {list.length > 0 && (
        <ul className="receipt-cards">
          {list.map(receipt => {
            const name = receiptName(shop, receipt)
            const own = photosOf(receipt)
            return (
              <li key={receipt.id}>
                <strong>{name}</strong>
                <div className="receipt-fields">
                  <label>Сумма, ₪<NumberField value={receipt.sum} label={`Сумма, ₪: ${name}`} placeholder="₪" disabled={disabled} onText={sum => update(receipt.id, { sum })} /></label>
                  <label>Дата<input type="date" value={receipt.date} disabled={disabled} aria-label={`Дата: ${name}`} onChange={event => { if (event.target.value) update(receipt.id, { date: event.target.value, no: nextReceiptNo(list, event.target.value, receipt.id) }) }} /></label>
                </div>
                {own.length > 0 && (
                  <div className="boom-receipt-list">
                    {own.map((id, index) => (
                      <BoomPhoto key={id} orderId={orderId} itemId={id} name={own.length > 1 ? `${name}, фото ${index + 1}` : name} stored={photos.includes(id)} file={added.find(item => item.id === id)?.file} receipt onSaved={() => onSaved(id)} onRemoved={() => drop(id)} />
                    ))}
                  </div>
                )}
                {!disabled && (
                  <div className="receipt-tools">
                    <button type="button" className="ord-secondary" onClick={() => choose(receipt.id)}>{own.length > 0 ? 'Ещё фото' : 'Добавить фото'}</button>
                    <button type="button" className="receipt-remove" aria-label={`Удалить чек ${name}`} onClick={() => remove(receipt)}>Удалить чек</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {!disabled && (
        <div className="receipt-add">
          <button type="button" className="ord-save" onClick={() => choose(null)}>Добавить чек с фото</button>
          <button type="button" className="ord-secondary" onClick={() => create()}>Без фото</button>
        </div>
      )}
    </section>
  )
}
