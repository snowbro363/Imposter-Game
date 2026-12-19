import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Regenerate the PNG app icons from public/ghost.svg with: npx pwa-assets-generator
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#100e25' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#100e25' } },
  },
  images: ['public/ghost.svg'],
})
