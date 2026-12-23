import { useState } from 'react'

export function NumberField({ value, label, placeholder, disabled, onText, onFocus }: { value: string; label: string; placeholder: string; disabled: boolean; onText: (value: string) => void; onFocus?: () => void }) {
  const [text, setText] = useState<string | null>(null)
  return <input inputMode="decimal" maxLength={20} value={text ?? value} placeholder={placeholder} disabled={disabled} aria-label={label} onFocus={() => { setText(value); onFocus?.() }} onBlur={() => setText(null)} onChange={event => { setText(event.target.value); onText(event.target.value) }} />
}
