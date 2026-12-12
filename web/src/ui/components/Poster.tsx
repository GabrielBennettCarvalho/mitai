import { useState } from 'react'
import { titleColour } from './titleColour.ts'
import styles from './Poster.module.css'

interface Props {
  name: string
  url: string | null
}

/** A title's poster, or a block in the title's colour when there isn't one. */
export function Poster({ name, url }: Props) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (url === null || url === failedUrl) {
    return (
      <div className={styles.poster} style={{ background: titleColour(name) }} aria-hidden="true">
        {name.slice(0, 1)}
      </div>
    )
  }
  // The name is always written next to the poster, so the image needs no description.
  return (
    <img
      className={styles.poster}
      src={url}
      alt=""
      width={342}
      height={513}
      loading="lazy"
      onError={() => setFailedUrl(url)}
    />
  )
}
