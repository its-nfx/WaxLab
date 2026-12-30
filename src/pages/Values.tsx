import type { Copy } from '../locales/ru'
export default function Values({ copy }: Copy) {
  return (
    <>
      <p>{copy.prices}</p>
      <a className="btn" href="https://bss-index.vercel.app/">
        {copy.visit}
      </a>
    </>
  )
}
