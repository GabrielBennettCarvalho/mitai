import styles from './Credits.module.css'

/** Required by TMDB's terms, with this exact sentence (decision 0003). */
export function Credits() {
  // TODO: add the TMDB logo, smaller than ours. The terms require it before this is public.
  return (
    <footer className={styles.credits}>
      <p>
        This website uses <a href="https://www.themoviedb.org/">TMDB</a> and the TMDB APIs but is not
        endorsed, certified, or otherwise approved by TMDB.
      </p>
    </footer>
  )
}
