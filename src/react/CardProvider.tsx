"use client"
import { createContext, useContext, type ReactNode } from 'react'
import type { ResolveBank } from '../core'
import type { BankConfig } from '../banks/types'
import { ptBR, type Labels } from './labels'
import type { CardTheme, ThemeName } from './themes'

export interface CardDefaults {
  banks?: readonly BankConfig[]
  resolveBank?: ResolveBank
  labels?: Labels
  theme?: ThemeName | CardTheme
}

const CardContext = createContext<CardDefaults>({})

/** Shares banks, resolver, labels and theme with every card and hook below it. */
export function CardProvider({ children, ...defaults }: CardDefaults & { children: ReactNode }) {
  return <CardContext.Provider value={defaults}>{children}</CardContext.Provider>
}

export const useCardDefaults = () => useContext(CardContext)
export function useLabels(labels?: Labels): Labels {
  const defaults = useCardDefaults()
  return labels ?? defaults.labels ?? ptBR
}
