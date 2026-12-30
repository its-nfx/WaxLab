import type { Copy } from '../locales/ru'
import { ArrowRight, Camera, Coins, Hexagon, Tag } from 'lucide-react'
export default function Home({ copy }: Copy) {
  const cards = [
    { name: copy.cards[0], page: 'Basics', Icon: Tag },
    { name: copy.cards[1], page: 'Beequips', Icon: Hexagon },
    { name: copy.cards[2], page: 'Values', Icon: Coins },
  ]
  return (
    <>
      <section className="hero">
        <div>
          <h1>
            {copy.heading[0]}
            <br />
            {copy.heading[1]}
          </h1>
          <p>{copy.intro}</p>
          <div className="flex flex-wrap gap-3">
            <a className="btn primary" href="#Beequips">
              {copy.browse} <ArrowRight size={19} />
            </a>
            <a className="btn" href="#Analyzer">
              <Camera size={19} /> {copy.analyze}
            </a>
          </div>
        </div>
        <img
          src="./images/scarf-bee.webp"
          width="1056"
          height="704"
          fetchPriority="high"
          alt={copy.illustration}
        />
      </section>
      <h2>{copy.start}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ name, page, Icon }) => (
          <a className="card" key={page} href={'#' + page}>
            <Icon size={34} />
            {name}
            <ArrowRight className="ml-auto" size={20} />
          </a>
        ))}
      </div>
    </>
  )
}
