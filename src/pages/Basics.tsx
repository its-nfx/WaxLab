import { waxText } from '../components/WaxText'
import { basics as russianBasics } from '../locales/ru'
import { localize } from '../locales/en'
const englishBasics = localize(russianBasics)
export default function Basics({ en }: { en: boolean }) {
  const basics = en ? englishBasics : russianBasics
  return (
    <article className="guide">
      {basics.map(({ title, text, columns, rows, star }, index) => (
        <details key={index}>
          <summary>
            {star && <span className="text-green-400">☆ </span>}
            {waxText(title)}
          </summary>
          <div className="fold">
            {text?.map((line) => (
              <p key={line}>{waxText(line)}</p>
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
                        <td key={i}>{waxText(cell)}</td>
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
