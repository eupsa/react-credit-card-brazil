import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'tsup'

const banks = readdirSync('src/banks').filter((f) => f.endsWith('.ts') && f !== 'types.ts')

export default defineConfig({
  entry: {
    index: 'src/react/index.ts',
    'core/index': 'src/core/index.ts',
    ...Object.fromEntries(banks.map((f) => [`banks/${f.slice(0, -3)}`, `src/banks/${f}`])),
    styles: 'src/styles/index.css',
  },
  format: ['esm', 'cjs'],
  dts: true,
  splitting: true,
  clean: true,
  // *.webp only exists with `gerar-bancos --logos=file`: the import stays in the output for the app's bundler.
  external: ['react', 'react-dom', /\.webp$/],
  // "use client" must be the very first statement of the React entry (Next.js App Router); esbuild may
  // drop it or place it after the CJS helpers, so normalize it here.
  async onSuccess() {
    for (const file of ['dist/index.js', 'dist/index.cjs']) {
      writeFileSync(file, `"use client";\n${readFileSync(file, 'utf8').replaceAll('"use client";', '')}`)
    }
    if (existsSync('src/banks/logos')) cpSync('src/banks/logos', 'dist/logos', { recursive: true })
  },
})
