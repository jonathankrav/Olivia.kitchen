import { useState } from 'react'
import { saveShopsFn } from '@/lib/shops'
import { itemKinds, kindLabels, mainSide, type CostSide, type Shop, type ShopSettings } from '@/lib/shops-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

export function ShopsPage({ initial }: { initial: ShopSettings | null }) {
  const [settings, setSettings] = useState<ShopSettings>(initial ?? { shops: [], defaults: { food: '', produce: '', dishware: '' }, main: {} })
  const [state, setState] = useState<'idle' | 'dirty' | 'saving' | 'saved' | 'error'>('idle')
  const { shops, defaults } = settings

  function update(patch: Partial<ShopSettings>) {
    setSettings({ ...settings, ...patch })
    setState('dirty')
  }

  function remove(shop: Shop) {
    if (!window.confirm(`Убрать магазин «${shop.name || 'без названия'}»? Его товары перейдут в магазин по умолчанию.`)) return
    update({
      shops: shops.filter(item => item.id !== shop.id),
      defaults: { food: defaults.food === shop.id ? '' : defaults.food, produce: defaults.produce === shop.id ? '' : defaults.produce, dishware: defaults.dishware === shop.id ? '' : defaults.dishware },
    })
  }

  async function save(event: React.FormEvent) {
    event.preventDefault()
    setState('saving')
    const result = await (saveShopsFn as unknown as Call<{ settings: ShopSettings | null }>)({ data: { settings } }).catch(() => ({ settings: null }))
    if (result.settings) setSettings(result.settings)
    setState(result.settings ? 'saved' : 'error')
  }

  return (
    <main className="ord-page app-page" dir="ltr" lang="ru">
      <header className="ord-top"><h1>Магазины</h1><div className="ord-top-actions"><a href="/app/more" className="ord-link">Назад</a></div></header>
      {initial === null ? <p className="ord-warning">Не удалось загрузить список. Обновите страницу.</p> : (
        <form onSubmit={save}>
          <section className="app-block">
            <h2>Магазин по умолчанию</h2>
            <div className="shops-defaults">
              {itemKinds.map(kind => (
                <label key={kind}>{kindLabels[kind]}
                  <select value={defaults[kind]} onChange={event => update({ defaults: { ...defaults, [kind]: event.target.value } })}>
                    <option value="">Не выбран</option>
                    {shops.map(shop => <option key={shop.id} value={shop.id}>{shop.name || 'Новый магазин'}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <p className="app-muted">Если у товара магазин выбран вручную, он не изменится.</p>
          </section>
          <section className="app-block">
            <h2>Список магазинов</h2>
            <p className="app-muted">Купленное из другой категории считается по ценам из списка, остаток чека идёт в основную категорию магазина.</p>
            <ul className="shops-list">
              {shops.map(shop => (
                <li key={shop.id}>
                  <label>Название<input value={shop.name} maxLength={40} required onChange={event => update({ shops: shops.map(item => (item.id === shop.id ? { ...item, name: event.target.value } : item)) })} /></label>
                  <label>Основная категория
                    <select value={mainSide(shop.id, settings.main)} onChange={event => update({ main: { ...settings.main, [shop.id]: event.target.value as CostSide } })}>
                      <option value="cost">Продукты</option>
                      <option value="dishware">Посуда</option>
                    </select>
                  </label>
                  <button type="button" onClick={() => remove(shop)}>Убрать магазин</button>
                </li>
              ))}
            </ul>
            <button type="button" className="ord-secondary" disabled={shops.length >= 30} onClick={() => update({ shops: [...shops, { id: `shop-${Date.now()}`, name: '' }] })}>Добавить магазин</button>
          </section>
          <div className="ord-actions">
            <button type="submit" className="ord-save" disabled={state === 'saving'}>Сохранить</button>
            <span className="ord-state" role="status">{state === 'saving' ? 'Сохраняю…' : state === 'saved' ? 'Сохранено' : state === 'dirty' ? 'Есть несохранённые изменения' : state === 'error' ? 'Не сохранилось, попробуйте ещё раз' : ''}</span>
          </div>
        </form>
      )}
    </main>
  )
}
