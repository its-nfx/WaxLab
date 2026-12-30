import type { Copy } from '../locales/ru'
import { useEffect, useRef, useState } from 'react'
import { scan, names, type Scan } from '../utils/ocr'
const waxTypes = ['Hard Wax', 'Swirled Wax', 'Caustic Wax', 'Soft Wax', 'Debug Wax', '?']
import { itemIcon } from '../utils/icons'
export default function Analyzer({ copy, en }: Copy & { en: boolean }) {
  const [file, setFile] = useState<File>()
  const [url, setUrl] = useState('')
  const [result, update] = useState<Scan>()
  const [error, fail] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function paste(e: ClipboardEvent) {
      const image = e.clipboardData?.files[0]
      if (image?.type.startsWith('image/')) {
        e.preventDefault()
        setFile(image)
      }
    }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  }, [])
  useEffect(() => {
    update(undefined)
    fail(false)
    if (!file) {
      setUrl('')
      return
    }
    let active = true
    const link = URL.createObjectURL(file)
    setUrl(link)
    const timer = setTimeout(() => {
      if (active) fail(true)
    }, 45000)
    scan(file)
      .then((r) => {
        if (active) {
          update(r)
          fail(false)
        }
      })
      .catch(() => {
        if (active) fail(true)
      })
      .finally(() => clearTimeout(timer))
    return () => {
      active = false
      clearTimeout(timer)
      URL.revokeObjectURL(link)
    }
  }, [file])
  return (
    <div
      className="reader"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        if (e.dataTransfer.files[0]?.type.startsWith('image/')) setFile(e.dataTransfer.files[0])
      }}
    >
      <p>{copy.upload}</p>
      <div className="flex flex-wrap gap-3">
        <button className="btn primary" onClick={() => input.current?.click()}>
          {copy.choose}
        </button>
        <input
          hidden
          ref={input}
          type="file"
          accept="image/*"
          onChange={(e) => {
            setFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        {file && (
          <button className="btn" onClick={() => setFile(undefined)}>
            {copy.remove}
          </button>
        )}
      </div>
      {url && (
        <div className="grid gap-6 mt-6 md:grid-cols-[minmax(230px,340px)_1fr] items-start">
          <img className="max-h-[650px] rounded-xl" src={url} alt={copy.preview} />
          <section aria-live="polite" className="bg-[#192f28] rounded-2xl p-6 min-w-0">
            {error ? (
              <span>
                {en
                  ? 'Could not read the card. Crop to the English item panel, including the red X and the stats.'
                  : 'Не удалось прочитать карточку. Обрежь скрин до английской панели предмета, оставив красный крестик и статы.'}
              </span>
            ) : !result ? (
              <span>
                {en ? 'Reading the card on this device…' : 'Распознаю карточку на устройстве…'}
              </span>
            ) : (
              <>
                <div className="flex gap-3 items-center">
                  {names.includes(result.name) && result.name !== 'Lump Of Coal' && (
                    <img src={itemIcon(result.name)} width="52" alt="" />
                  )}
                  <strong>{en ? 'Check the results' : 'Проверь результат'}</strong>
                </div>
                <label>
                  Beequip
                  <input
                    list="names"
                    value={result.name}
                    onChange={(e) => update({ ...result, name: e.target.value })}
                  />
                </label>
                <datalist id="names">
                  {names.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </datalist>
                <label>
                  {en ? 'Potential' : 'Потенциал'}{' '}
                  <span className="text-yellow-400">{'★'.repeat(Number(result.stars) || 0)}</span>
                  <select
                    value={result.stars}
                    onChange={(e) => update({ ...result, stars: e.target.value })}
                  >
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {en ? 'Stats and abilities' : 'Статы и способности'}
                  <textarea
                    rows={Math.min(14, Math.max(6, result.stats.split('\n').length))}
                    value={result.stats}
                    onChange={(e) => update({ ...result, stats: e.target.value })}
                  />
                </label>
                <label>
                  {en ? 'Waxes used' : 'Использовано восков'}
                  <select
                    value={result.waxes}
                    onChange={(e) =>
                      update({
                        ...result,
                        waxes: e.target.value,
                        slots: Array.from(
                          { length: Number(e.target.value) },
                          (_, i) => result.slots[i] || '? ?',
                        ),
                      })
                    }
                  >
                    <option value="">?</option>
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                {result.slots.some((slot) => slot.endsWith('?')) && (
                  <p className="text-sm">
                    {en
                      ? 'Some ✓/✗ marks could not be read. Set them manually or upload a screenshot showing the bottom of every slot.'
                      : 'Не удалось прочитать часть отметок ✓/✗. Укажи их вручную или загрузи скрин, где виден низ всех слотов.'}
                  </p>
                )}
                {result.slots.length > 0 && (
                  <ol>
                    {result.slots.map((slot, i) => {
                      const type = slot.slice(0, -2),
                        status = slot.slice(-1)
                      function change(value: string) {
                        if (result)
                          update({
                            ...result,
                            slots: result.slots.map((old, j) => (j === i ? value : old)),
                          })
                      }
                      return (
                        <li className="flex items-center gap-2" key={i}>
                          <span>{i + 1}.</span>
                          {type !== '?' && <img src={itemIcon(type, 'waxes')} width="30" alt="" />}
                          <select
                            aria-label={(en ? 'Wax ' : 'Воск ') + (i + 1)}
                            value={type}
                            onChange={(e) => change(e.target.value + ' ' + status)}
                          >
                            {waxTypes.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                          <select
                            aria-label={(en ? 'Outcome ' : 'Результат ') + (i + 1)}
                            style={{
                              width: 68,
                              flexShrink: 0,
                              color: status === '✓' ? '#92e2b7' : status === '✗' ? '#ffab89' : 'inherit',
                            }}
                            value={status}
                            onChange={(e) => change(type + ' ' + e.target.value)}
                          >
                            {['✓', '✗', '?'].map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        </li>
                      )
                    })}
                  </ol>
                )}
                <details className="mt-4">
                  <summary>OCR</summary>
                  <pre className="whitespace-pre-wrap break-words">{result.raw}</pre>
                </details>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
