import { useState } from 'react'
import { usePrefs } from '../prefs'
import { Button, Modal } from './UI'

/**
 * The shared 18+ gate. Turning it on asks for confirmation; turning it off is instant. Every game
 * reads the same preference, so enabling it once applies everywhere. Place it in a game's setup
 * wherever that game offers adult decks or categories.
 */
export function AdultToggle({ label = '18+ content' }: { label?: string }) {
  const { adultContent, update } = usePrefs()
  const [confirming, setConfirming] = useState(false)
  return <>
    <div className="setting">
      <div className="label" id="adult-content">🔞 {label}</div>
      <div className="segments" role="group" aria-labelledby="adult-content">
        <Button aria-pressed={!adultContent} onClick={() => update({ adultContent: false })}>Off</Button>
        <Button aria-pressed={adultContent} onClick={() => adultContent || setConfirming(true)}>On</Button>
      </div>
    </div>
    {confirming && <Modal title="Show 18+ content?" close={() => setConfirming(false)}>
      <p>Adult decks have suggestive party humor about dating, nightlife and drinking. Turn this on only if everyone playing is 18 or older and okay with it. It applies to every game on this device until you turn it off.</p>
      <Button className="primary" onClick={() => {
        update({ adultContent: true })
        setConfirming(false)
      }}>Everyone is 18+, turn on</Button>
      <Button className="text" onClick={() => setConfirming(false)}>Cancel</Button>
    </Modal>}
  </>
}
