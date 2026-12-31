import { Manual, Picker } from '../components/Manual'
import { ImagePlus } from 'lucide-react'
import type { Copy } from '../locales/ru'
import { useEffect, useRef, useState } from 'react'
import { scan, names, type Scan } from '../utils/ocr'
const waxTypes = ['Hard Wax', 'Swirled Wax', 'Caustic Wax', 'Soft Wax', 'Debug Wax', '?']
import { itemIcon } from '../utils/icons'
import WaxAdvice from '../components/WaxAdvice'
import { waxSlot } from '../utils/recommend'
export default function Analyzer({ copy, en }: Copy & { en: boolean }) {
  const [values, change] = useState<Record<string, string>>({})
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
      <aside className="mb-5 rounded-xl border border-[#ffcb3544] bg-[#ffcb350a] px-4 py-3 text-base">
        <strong className="text-[#ffcb35]">
          {en ? 'Very early version. ' : 'Очень ранняя версия. '}
        </strong>
        {en
          ? 'Recommendations can often be wrong. Before using wax, check the '
          : 'Анализатор может часто ошибаться. Перед ваксингом лучше свериться с '}
        <a className="underline" href="#Beequips">
          {en ? 'Beequip guide' : 'гайдом по биквипам'}
        </a>
        .
      </aside>
      <input
        hidden
        ref={input}
        type="file"
        accept="image/*"
        onChange={(e) => {
          if (e.target.files?.[0]) setFile(e.target.files[0])
          e.target.value = ''
        }}
      />
      {result ? (
        <WaxAdvice
          key={file ? 'scan' : result.name}
          card={result}
          en={en}
          preview={url}
          choose={() => input.current?.click()}
          reset={() => {
            setFile(undefined)
            update(undefined)
          }}
        >
          {!file ? (
            <Manual card={result} en={en} update={update} values={values} change={change} />
          ) : (
            <>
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
              {(file || !['Whistle', 'Elf Cap', 'Beesmas Tree Hat'].includes(result.name)) && (
                <label>
                  {en ? 'Stats and abilities' : 'Статы и способности'}
                  <textarea
                    placeholder={
                      en
                        ? 'One English stat per line, e.g. +2% Bee Ability Pollen'
                        : 'По одному стату на английском в строке, например +2% Bee Ability Pollen'
                    }
                    rows={Math.min(14, Math.max(6, result.stats.split('\n').length))}
                    value={result.stats}
                    onChange={(e) => update({ ...result, stats: e.target.value })}
                  />
                </label>
              )}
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
                    ? 'Choose the wax type and mark each Hard Wax as a success or failure.'
                    : 'Выбери тип воска и укажи для каждого Hard Wax, сработал он или нет.'}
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
                          onChange={(e) => change(waxSlot(e.target.value, type === '?' ? status : '?'))}
                        >
                          {waxTypes.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                        {type === 'Hard Wax' ? (
                          <select
                            aria-label={(en ? 'Outcome ' : 'Результат ') + (i + 1)}
                            style={{
                              width: 68,
                              flexShrink: 0,
                              color: status === '✓' ? '#92e2b7' : status === '✗' ? '#ffab89' : 'inherit',
                            }}
                            value={status}
                            onChange={(e) => change(waxSlot(type, e.target.value))}
                          >
                            {['✓', '✗', '?'].map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className="w-[68px] shrink-0 text-center text-[#92e2b7]"
                            aria-label={(en ? 'Outcome ' : 'Результат ') + (i + 1)}
                          >
                            {status}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )}
              {file && (
                <details className="mt-4">
                  <summary>OCR</summary>
                  <pre className="whitespace-pre-wrap break-words">{result.raw}</pre>
                </details>
              )}
            </>
          )}
        </WaxAdvice>
      ) : file ? (
        <div className="wax-panel" role="status">
          {error
            ? en
              ? 'Could not read the card. Include the red X and the full English item panel.'
              : 'Не удалось прочитать скрин. Нужна английская карточка целиком с красным крестиком.'
            : en
              ? 'Reading your screenshot…'
              : 'Распознаю скриншот…'}
          <div className="flex flex-wrap gap-3">
            {error && (
              <button className="btn primary" onClick={() => input.current?.click()}>
                {copy.choose}
              </button>
            )}
            <button className="btn" onClick={() => setFile(undefined)}>
              {copy.remove}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 items-start">
            <div className="wax-drop">
              <button className="btn primary" onClick={() => input.current?.click()}>
                <ImagePlus size={20} />
                {copy.choose}
              </button>
              <div>
                {en
                  ? 'Paste with Ctrl+V or drop a screenshot here'
                  : 'Вставь через Ctrl+V или перетащи скрин сюда'}
              </div>
              <div className="text-sm text-[#aec6bb]">
                {en
                  ? 'Include the red X and stats. Use manual entry if the card does not fit.'
                  : 'Оставь красный крестик и статы на английском. Если карточка не помещается, введи данные вручную.'}
              </div>
            </div>
            <div className="rounded-2xl bg-[#192f28] p-4 max-md:order-first">
              <div className="text-sm mb-2">{en ? 'Enter manually' : 'Ввести вручную'}</div>
              <Picker
                en={en}
                choose={(name) => {
                  change({})
                  update({ name, stars: '0', stats: '', slots: [], waxes: '0', raw: '' })
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
