import type { GameDefinition } from '../../app/types'
import { CharacterDraftArt } from './Art'
import './character-draft.css'

export const characterDraft: GameDefinition = {
  id: 'character-draft',
  name: 'Character Draft',
  tagline: 'Stop the roll, draft Marvel or anime characters, then fight over whose lineup is best.',
  players: [1, 8],
  theme: 'character-draft',
  card: 'draft',
  Art: CharacterDraftArt,
  quitMessage: 'This draft will end. Your players and settings will stay.',
  load: async () => {
    const [{ useCharacterDraft }, { CharacterDraftRules }] = await Promise.all([import('./useCharacterDraft'), import('./Rules')])
    return { useGame: useCharacterDraft, Rules: CharacterDraftRules }
  },
}
