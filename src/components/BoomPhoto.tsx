import { useEffect, useRef, useState } from 'react'
import { getBoomPhotoFn, setBoomPhotoFn } from '@/lib/orders'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

async function shrink(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}

export function BoomPhoto({ orderId, itemId, name, stored }: { orderId: string; itemId: string; name: string; stored: boolean }) {
  const [image, setImage] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'saving' | 'unsaved' | 'unread' | 'missing'>('idle')
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const touched = useRef(false)

  async function load() {
    setState('loading')
    const result = await (getBoomPhotoFn as unknown as Call<{ image: string | null }>)({ data: { id: orderId, item: itemId } }).catch(() => ({ image: null }))
    if (touched.current) return
    setImage(result.image)
    setState(result.image ? 'idle' : 'missing')
  }

  useEffect(() => {
    if (stored && !touched.current) void load()
  }, [stored])

  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])

  async function save(data: string) {
    setState('saving')
    const result = await (setBoomPhotoFn as unknown as Call<{ ok: boolean }>)({ data: { id: orderId, item: itemId, image: data } }).catch(() => ({ ok: false }))
    setState(result.ok ? 'idle' : 'unsaved')
  }

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    touched.current = true
    setOpen(false)
    let data = ''
    try {
      data = await shrink(file)
    } catch {
      setState('unread')
      return
    }
    setImage(data)
    await save(data)
  }

  async function remove() {
    if (!window.confirm(`Удалить фото: ${name}?`)) return
    touched.current = true
    setState('saving')
    const result = await (setBoomPhotoFn as unknown as Call<{ ok: boolean }>)({ data: { id: orderId, item: itemId, image: null } }).catch(() => ({ ok: false }))
    if (!result.ok) {
      setState('idle')
      window.alert('Не удалось удалить фото. Попробуйте ещё раз.')
      return
    }
    setOpen(false)
    setImage(null)
    setState('idle')
  }

  const busy = state === 'saving' || state === 'loading'

  return (
    <div className="boom-photo">
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      {image
        ? <button type="button" className="boom-thumb" onClick={() => setOpen(true)} aria-label={`Открыть фото: ${name}`}><img src={image} alt={name} /></button>
        : state === 'missing'
          ? <button type="button" className="ord-secondary" onClick={() => void load()}>Загрузить фото снова</button>
          : <button type="button" className="ord-secondary" disabled={busy} onClick={() => input.current?.click()} aria-label={`Добавить фото: ${name}`}>{busy ? 'Загружаю…' : 'Добавить фото'}</button>}
      {image && state === 'saving' && <small role="status">Сохраняю…</small>}
      {image && state === 'unsaved' && <button type="button" className="boom-retry" onClick={() => void save(image)}>Не сохранено. Повторить</button>}
      {state === 'unread' && <small role="status">Не удалось открыть этот файл</small>}
      {open && image && (
        <dialog ref={dialog} className="boom-dialog" onClose={() => setOpen(false)} aria-label={name}>
          <strong>{name}</strong>
          <img src={image} alt={name} />
          <div>
            <button type="button" className="ord-secondary" onClick={() => input.current?.click()}>Заменить</button>
            <button type="button" className="ord-secondary" disabled={busy} onClick={remove}>Удалить</button>
            <button type="button" className="ord-save" onClick={() => dialog.current?.close()}>Закрыть</button>
          </div>
        </dialog>
      )}
    </div>
  )
}
