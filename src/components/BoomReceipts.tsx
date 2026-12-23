import { useRef, useState } from 'react'
import { BoomPhoto } from '@/components/BoomPhoto'

export function BoomReceipts({ orderId, prefix, stored, onSaved, onRemoved }: { orderId: string; prefix: string; stored: string[]; onSaved: (id: string) => void; onRemoved: (id: string) => void }) {
  const [added, setAdded] = useState<{ id: string; file: File }[]>([])
  const [removed, setRemoved] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])]
    event.target.value = ''
    const stamp = Date.now()
    setAdded(current => [...current, ...files.map((file, index) => ({ id: `${prefix}${stamp}-${String(index).padStart(2, '0')}`, file }))])
  }

  const ids = [...new Set([...stored, ...added.map(item => item.id)])].filter(id => !removed.includes(id)).sort()

  return (
    <section className="boom-receipts" aria-label="Фото чека">
      <h2>Фото чека</h2>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={pick} />
      {ids.length > 0 && (
        <div className="boom-receipt-list">
          {ids.map((id, index) => (
            <BoomPhoto
              key={id}
              orderId={orderId}
              itemId={id}
              name={`Чек, фото ${index + 1}`}
              stored={stored.includes(id)}
              file={added.find(item => item.id === id)?.file}
              receipt
              onSaved={() => onSaved(id)}
              onRemoved={() => { setRemoved(current => [...current, id]); onRemoved(id) }}
            />
          ))}
        </div>
      )}
      <button type="button" className="ord-secondary" onClick={() => input.current?.click()}>{ids.length > 0 ? 'Добавить ещё фото чека' : 'Добавить фото чека'}</button>
    </section>
  )
}
