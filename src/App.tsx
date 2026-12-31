import { useEffect, useState } from 'react'
import { ru } from './locales/ru'
import { localize } from './locales/en'
import { trackPage } from './utils/analytics'
import Home from './pages/Home'
import Basics from './pages/Basics'
import Beequips from './pages/Beequips'
import Analyzer from './pages/Analyzer'
import Values from './pages/Values'
import About from './pages/About'
const english = localize(ru)
function initialLanguage() {
  try {
    return localStorage.getItem('waxlab.lang') !== 'ru'
  } catch {
    return true
  }
}
const pages = Object.keys(ru.pages)
export default function App() {
  const [en, setEn] = useState(initialLanguage)
  const copy = en ? english : ru
  const label = (key: string) => copy.pages[key as keyof typeof copy.pages]
  useEffect(() => {
    const lang = en ? 'en' : 'ru'
    document.documentElement.lang = lang
    document.title = 'WaxLab · ' + copy.heading.join(' ')
    try {
      localStorage.setItem('waxlab.lang', lang)
    } catch {
      /* Storage may be disabled in offline previews. */
    }
  }, [en, copy])
  const [page, set] = useState(location.hash.slice(1))
  useEffect(() => {
    function change() {
      set(location.hash.slice(1))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const home = !pages.includes(page)
  const route = home ? '' : page
  useEffect(() => trackPage(route), [route])
  return (
    <>
      <header>
        <a href="#" className="brand">
          <img src="./favicon.svg" width="48" height="48" alt="" />
          WaxLab
        </a>
        <nav>
          {pages.map((p) => (
            <a key={p} aria-current={page === p ? 'page' : undefined} href={'#' + p}>
              {label(p)}
            </a>
          ))}
        </nav>
        <div className="languages" role="group" aria-label={en ? 'Language' : 'Язык'}>
          <button lang="ru" aria-label="Русский" aria-pressed={!en} onClick={() => setEn(false)}>
            RU
          </button>
          <button lang="en" aria-label="English" aria-pressed={en} onClick={() => setEn(true)}>
            ENG
          </button>
        </div>
      </header>
      <main key={page}>
        {home ? (
          <Home copy={copy} />
        ) : (
          <section className="py-16">
            <a href="#">← WaxLab</a>
            <h1 className="mt-6">{label(page)}</h1>
            {page === 'About' ? (
              <About en={en} />
            ) : page === 'Analyzer' ? (
              <Analyzer copy={copy} en={en} />
            ) : page === 'Basics' ? (
              <Basics en={en} />
            ) : page === 'Values' ? (
              <Values copy={copy} />
            ) : (
              <Beequips en={en} />
            )}
          </section>
        )}
      </main>
    </>
  )
}
