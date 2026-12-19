import { describe, expect, test } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { App } from '../../src/app/App'
import { games } from '../../src/app/registry'
import { PrefsProvider } from '../../src/shared/prefs'
import { PassScreen } from '../../src/shared/ui/PassScreen'
import { categories, visibleCategories } from '../../src/content/words'

// jsdom has no <dialog> methods.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true }
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false }

const renderApp = () => render(<PrefsProvider><App/></PrefsProvider>)

describe('shell', () => {
  test('the chooser lists every registered game', () => {
    history.replaceState(null, '', '/')
    renderApp()
    for (const game of games) expect(screen.getByRole('button', { name: 'Play ' + game.name })).toBeTruthy()
  })

  test('the URL keeps the open game across a reload', async () => {
    history.replaceState(null, '', '/#/imposter')
    renderApp()
    expect(screen.getByRole('button', { name: 'Choose a game' })).toBeTruthy()
    expect((await screen.findByRole('heading', { level: 1, name: /Imposter/ })).textContent).toContain('Imposter')
  })

  test('sound preference is shared and persisted', () => {
    history.replaceState(null, '', '/')
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Mute sound effects' }))
    expect(JSON.parse(localStorage.getItem('party.prefs.v1')!).muted).toBe(true)
  })
})

describe('secrets', () => {
  test('a closed pass card holds no secret text', () => {
    render(<PassScreen player="Ana" ghost={0} done={() => {}} secret={() => <b>Mango</b>}/>)
    expect(document.body.textContent).not.toContain('Mango')
  })

  test('turning 18+ off drops After Dark picks from Imposter', async () => {
    const adult = categories.find(c => c.audience === 'adult')!
    localStorage.setItem('imposter.settings.v1', JSON.stringify({ categories: ['animals', adult.id] }))
    history.replaceState(null, '', '/#/imposter')
    renderApp()
    await screen.findByRole('heading', { level: 1, name: /Imposter/ })
    expect(JSON.parse(localStorage.getItem('imposter.settings.v1')!).categories).toEqual(['animals'])
  })

  test('18+ categories stay hidden until the gate is on', () => {
    expect(visibleCategories(false).every(c => c.audience === 'all')).toBe(true)
    expect(visibleCategories(true)).toHaveLength(categories.length)
  })
})
