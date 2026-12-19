import { Icon } from '../shared/ui/UI'

const video = 'im6tbN9SZXs'
const source = `https://www.youtube-nocookie.com/embed/${video}?playsinline=1&autoplay=1&loop=1&playlist=${video}`

// Keep one native player outside the animated screens so changing turns never restarts it.
export function MusicPlayer({ home }: { home: boolean }) {
  return <aside className={home ? 'music-panel at-setup' : 'music-panel'} aria-label="Background music">
    <div className="row">
      <span><Icon name="music" size={16}/>Littleroot Town</span>
      <a href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noopener">YouTube ↗</a>
    </div>
    <iframe title="Littleroot Town on YouTube" src={source}
      referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>
  </aside>
}
