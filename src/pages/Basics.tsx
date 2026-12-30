import { waxText } from '../components/WaxText'
import { basics as russianBasics } from '../locales/ru'
import { localize } from '../locales/en'
import { itemIcon } from '../utils/icons'
import { Fragment } from 'react'

function guideText(text: string) {
  return text.split(/(\d(?:–\d)?★)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part.slice(0, -1)}
        <span className="text-[#ffcb35]">★</span>
      </span>
    ) : (
      <Fragment key={i}>{waxText(part)}</Fragment>
    ),
  )
}
const englishBasics = localize(russianBasics)
export default function Basics({ en }: { en: boolean }) {
  const basics = en ? englishBasics : russianBasics
  return (
    <article className="guide">
      {basics.map(({ title, text, columns, rows, star, beequipIcons }, index) => (
        <details key={index}>
          <summary>
            {star && <span className="text-green-400">☆ </span>}
            {waxText(title)}
          </summary>
          <div className="fold">
            {text?.map((line) => (
              <p key={line}>{guideText(line)}</p>
            ))}
            {rows && (
              <table>
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i}>
                          {beequipIcons && i === 0 ? (
                            <span className="flex items-center gap-3 max-sm:flex-col max-sm:items-start max-sm:gap-1">
                              <img
                                className="size-9 shrink-0 object-contain"
                                src={itemIcon(cell.split(' (')[0])}
                                alt=""
                              />
                              {cell}
                            </span>
                          ) : (
                            guideText(cell)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </details>
      ))}
    </article>
  )
}
