import type { Preview } from '@storybook/react-vite'
import '../src/styles/index.css'

const preview: Preview = {
  globalTypes: {
    scheme: {
      description: 'Light or dark page',
      toolbar: { title: 'Tema', items: ['light', 'dark'], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: 'light' },
  decorators: [
    (Story, { globals }) => {
      const dark = globals.scheme === 'dark'
      return (
        <div style={{ colorScheme: dark ? 'dark' : 'light', background: dark ? '#0b0d12' : '#f5f6f8', color: dark ? '#f3f4f6' : '#111827', padding: 32, minHeight: '100vh', boxSizing: 'border-box' }}>
          <Story />
        </div>
      )
    },
  ],
}
export default preview
