import { useEffect, useRef, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { itemIcon } from '../utils/icons'
import { scan } from '../utils/ocr'
import { endpoint, fromStats, quote, type Form } from '../data/values'

const blank: Form = { waxes: '5', stars: '', bap: '0', atl: '0' }
export default function Values({ en }: { en: boolean }) {
  const t = (a: string, b: string) => (en ? a : b)
  const [form, set] = useState(blank)
  const [file, load] = useState<File>()
  const [stage, show] = useState<'manual' | 'scan' | 'wrong' | 'error' | 'review'>('manual')
  const [result, display] = useState<ReturnType<typeof quote> | 'offline' | 'loading'>()
  const input = useRef<HTMLInputElement>(null)
  const request = useRef<AbortController | null>(null)
  function clear() {
    request.current?.abort()
    display(undefined)
  }
  useEffect(() => {
    function paste(e: ClipboardEvent) {
      const f = e.clipboardData?.files[0]
      if (f?.type.startsWith('image/')) load(f)
    }
    window.addEventListener('paste', paste)
    return () => {
      window.removeEventListener('paste', paste)
      request.current?.abort()
    }
  }, [])
  useEffect(() => {
    if (!file) return
    let active = true
    clear()
    show('scan')
    scan(file)
      .then((r) => {
        if (!active) return
        if (r.name !== 'Paper Angel') {
          show('wrong')
          return
        }
        set({ stars: r.stars, waxes: r.waxes, ...fromStats(r.stats) })
        show('review')
      })
      .catch(() => {
        if (active) show('error')
      })
    return () => {
      active = false
    }
  }, [file])
  async function fetchPrice() {
    clear()
    const c = new AbortController()
    request.current = c
    display('loading')
    const timer = setTimeout(() => {
      c.abort()
      display('offline')
    }, 12000)
    try {
      const response = await fetch(endpoint, { signal: c.signal, referrerPolicy: 'no-referrer' })
      if (!response.ok) throw Error()
      const data = await response.json()
      if (!c.signal.aborted) display(quote(data, form))
    } catch {
      if (!c.signal.aborted) display('offline')
    } finally {
      clearTimeout(timer)
    }
  }
  function field(key: keyof Form, label: string, max: number) {
    return (
      <label>
        {label}
        <select
          value={form[key]}
          onChange={(e) => {
            clear()
            set({ ...form, [key]: e.target.value })
          }}
        >
          {['waxes', 'stars'].includes(key) && <option value="">?</option>}
          {Array.from({ length: max + 1 }, (_, i) => (
            <option key={i} value={i}>
              {i}
              {key === 'stars' ? '★' : key === 'waxes' ? '' : '%'}
            </option>
          ))}
        </select>
      </label>
    )
  }
  const msg = {
    offline: t('BSS Index is unavailable. Try again later.', 'BSS Index недоступен. Попробуй позже.'),
    loading: t('Checking BSS Index…', 'Запрашиваю цену…'),
    missing: t('No matching roll found.', 'Такого ролла нет в ответе.'),
    ambiguous: t(
      'Multiple prices match. Check BSS Index.',
      'Подходит несколько цен. Сверься с BSS Index.',
    ),
    schema: t('Unrecognized price format.', 'Не удалось прочитать формат цен API.'),
  }
  const fmt = new Intl.NumberFormat(en ? 'en' : 'ru')
  const valid =
    form.waxes === '0'
      ? form.stars !== ''
      : form.waxes === '5' && [form.bap, form.atl].every((x) => ['0', '1', '2', '3'].includes(x))
  return (
    <div
      className="reader"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        const f = e.dataTransfer.files[0]
        if (f?.type.startsWith('image/')) load(f)
      }}
    >
      <section className="wax-panel">
        <div className="flex items-center gap-4">
          <img width="58" src={itemIcon('Paper Angel')} alt="" />
          <strong className="text-2xl">Paper Angel</strong>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn" onClick={() => input.current?.click()}>
            <ImagePlus size={18} />
            {t('Upload screenshot', 'Загрузить скрин')}
          </button>
          <button
            className="edit-card"
            onClick={() => {
              load(undefined)
              clear()
              set(blank)
              show('manual')
            }}
          >
            {t('Enter manually', 'Ввести вручную')}
          </button>
        </div>
        <input
          hidden
          ref={input}
          type="file"
          accept="image/*"
          onChange={(e) => {
            if (e.target.files?.[0]) load(e.target.files[0])
            e.target.value = ''
          }}
        />
        <div role="status" className="text-base text-[#bfd5cb]">
          {
            {
              manual: t(
                'Paste with Ctrl+V, drop a screenshot or select your stats below.',
                'Вставь скрин через Ctrl+V, перетащи его сюда или выбери статы ниже.',
              ),
              review: t(
                'Verify the scan. Missing bonuses default to 0.',
                'Проверь распознавание. Пропущенные бонусы считаются нулём.',
              ),
              scan: t('Reading screenshot…', 'Распознаю скрин…'),
              wrong: t(
                'Only Paper Angel is supported. Check the item name.',
                'Пока поддерживается только Paper Angel. Проверь название.',
              ),
              error: t(
                'Could not read the card. Try manual entry.',
                'Не удалось прочитать карточку. Попробуй ручной ввод.',
              ),
            }[stage]
          }
        </div>
        {(stage === 'manual' || stage === 'review') && (
          <>
            {field('waxes', t('Waxes used', 'Использовано восков'), 5)}
            {form.waxes === '0' ? (
              field('stars', t('Potential', 'Потенциал'), 5)
            ) : form.waxes === '5' ? (
              <>
                <div className="text-sm">{t('Hive Bonuses only', 'Только бонусы улья')}</div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {field('bap', 'Bee Ability Pollen', 3)}
                  {field('atl', 'Ability Token Lifespan', 3)}
                </div>
              </>
            ) : (
              <div>{t('Prices require 0 or 5 waxes.', 'Для оценки нужно 0 или 5 восков.')}</div>
            )}
            <button
              className="btn primary"
              disabled={!valid || result === 'loading'}
              onClick={fetchPrice}
            >
              {t('Check price', 'Узнать цену')}
            </button>
            <div aria-live="polite">
              {typeof result === 'object' ? (
                <strong className="text-2xl text-[#ffcb35]">
                  {result.floor ? t('From ', 'От ') : ''}
                  {fmt.format(result.min)}
                  {!result.floor && result.max !== null && result.max !== result.min
                    ? '–' + fmt.format(result.max)
                    : ''}{' '}
                  Signs
                </strong>
              ) : (
                result && msg[result]
              )}
            </div>
          </>
        )}
        <div className="text-sm text-[#aec6bb]">
          {t('Price source', 'Источник цен')} ·{' '}
          <a href={endpoint} target="_blank" rel="noreferrer" className="underline">
            BSS Index ↗
          </a>
        </div>
      </section>
    </div>
  )
}
