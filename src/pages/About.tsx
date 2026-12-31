import { ArrowUpRight, MessageSquare } from 'lucide-react'

export default function About({ en }: { en: boolean }) {
  const repo = 'https://github.com/its-nfx/WaxLab'
  const links = [
    [
      'Beequip Waxing Guide',
      'https://docs.google.com/document/d/1J3QtI17Pl3fgjF0Z1FFeqx65A_Rt29iN-m55oAuKYow/edit?tab=t.0',
    ],
    [
      en
        ? 'Dapper Bear’s Shop · Max rarity by slot'
        : 'Магазин Dapper Bear · Максимальная редкость по слотам',
      'https://docs.google.com/spreadsheets/d/1HwelyR0D-nwBUbvuFOLDHZUviyUbpNKBg7RdKQDP3yc/edit',
    ],
    [
      en ? 'Stat weights · Riot' : 'Веса выпадения статов · Riot',
      'https://docs.google.com/spreadsheets/d/1DFvWFNN7euft6ELtkif0BgORQIppZ3PnrLWwk0dfAEQ/edit#gid=690777983',
    ],
    [en ? 'WaxLab source code' : 'Исходный код WaxLab', repo],
  ]
  return (
    <div className="max-w-3xl">
      <p className="max-w-full">
        {en
          ? 'WaxLab is a fan-made toolkit for Bee Swarm Simulator. Explore Beequip guides and choose your next wax.'
          : 'WaxLab — фанатский сайт для игроков Bee Swarm Simulator. Здесь можно изучить биквипы и выбрать следующий воск.'}
      </p>
      <section className="rounded-2xl bg-[#192f28] p-6">
        <h2 className="mt-0 mb-3">{en ? 'Found a bug?' : 'Нашёл ошибку?'}</h2>
        <div className="mb-5 text-[#c2d2c8]">
          {en
            ? 'Tell us which Beequip you used, what happened and what you expected. GitHub issues are public, so hide personal details in screenshots.'
            : 'Укажи название биквипа, что произошло и чего ты ожидал. Обращения на GitHub публичные, поэтому скрой личные данные на скриншотах.'}
        </div>
        <a className="btn primary" href={repo + '/issues/new'} target="_blank" rel="noreferrer">
          <MessageSquare size={19} />
          {en ? 'Report on GitHub' : 'Сообщить на GitHub'}
        </a>
      </section>
      <h2>{en ? 'Sources and links' : 'Источники и ссылки'}</h2>
      {links.map(([label, url]) => (
        <a
          key={url}
          className="flex items-center justify-between gap-3 border-b border-white/10 py-3 hover:text-[#ffcb35]"
          href={url}
          target="_blank"
          rel="noreferrer"
        >
          {label}
          <ArrowUpRight className="shrink-0 text-[#ffcb35]" size={19} />
        </a>
      ))}
      <p className="max-w-full text-base">
        {en
          ? 'The Analyzer reads screenshots on your device. WaxLab uses GoatCounter for page visit statistics.'
          : 'Анализатор обрабатывает скриншоты на твоём устройстве. Статистику посещений страниц собирает GoatCounter.'}
      </p>
      <footer className="text-center text-base text-[#c2d2c8]">
        {en ? 'Made with 💗 by ' : 'Сделано с 💗 от '}
        <a href="https://github.com/its-nfx" className="font-bold text-[#ffcb35] hover:underline">
          its-nfx
        </a>
      </footer>
    </div>
  )
}
