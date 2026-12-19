import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/nunito'
// Shared styles load first; each game's own stylesheet comes after and can override them.
import './styles/base.css'
import './app/chooser.css'
import { App } from './app/App'
import { PrefsProvider } from './shared/prefs'
import { registerServiceWorker } from './app/pwa'

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <PrefsProvider><App/></PrefsProvider>
  </MotionConfig>
)

registerServiceWorker()
