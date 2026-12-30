import type { Copy } from '../locales/ru'
import { useEffect, useState } from 'react'
export default function Analyzer({ copy }: Copy) {
  const [file, setFile] = useState<File>()
  const [url, setUrl] = useState('')
  useEffect(() => {
    function paste(e: ClipboardEvent) {
      const image = e.clipboardData?.files[0]
      if (image?.type.startsWith('image/')) setFile(image)
    }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  }, [])
  useEffect(() => {
    if (!file) {
      setUrl('')
      return
    }
    const link = URL.createObjectURL(file)
    setUrl(link)
    return () => URL.revokeObjectURL(link)
  }, [file])
  return (
    <>
      <p>{copy.upload}</p>
      <label className="btn primary cursor-pointer">
        {copy.choose}
        <input
          className="sr-only"
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      </label>
      {url && (
        <>
          <img className="max-h-96 my-5" src={url} alt={copy.preview} />
          <button className="btn" onClick={() => setFile(undefined)}>
            {copy.remove}
          </button>
        </>
      )}
    </>
  )
}
