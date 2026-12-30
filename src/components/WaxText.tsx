import { Fragment } from 'react'
import { itemIcon } from '../utils/icons'
export function waxText(text: string) {
  const parts = text.split(/(\b(?:Hard|Soft|Swirled|Caustic|Debug) Wax\b|\bTurpentine\b)/g)
  if (parts.length === 1) return text
  return (
    <span>
      {parts.map((word, i) =>
        i % 2 ? (
          <span className="wax-name" key={i}>
            <img alt="" src={itemIcon(word, 'waxes')} />
            {word}
          </span>
        ) : (
          <Fragment key={i}>{word}</Fragment>
        ),
      )}
    </span>
  )
}
