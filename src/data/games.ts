export type GameStatus = 'etude' | 'prototype' | 'disponible'

export interface Game {
  id: string
  name: string
  category: string
  description: string
  status: GameStatus
}

export const STATUS_LABEL: Record<GameStatus, string> = {
  etude: 'En étude',
  prototype: 'Prototype',
  disponible: 'Disponible',
}

export const games: Game[] = [
  {
    id: 'orixo',
    name: 'ORIXO',
    category: 'Logique',
    description: 'Remplir la grille en choisissant la bonne direction, dans le bon ordre.',
    status: 'prototype',
  },
  {
    id: 'strategie',
    name: 'Expérience stratégie',
    category: 'Stratégie',
    description: 'Anticiper, choisir et s’adapter face à un adversaire.',
    status: 'etude',
  },
  {
    id: 'reflexion',
    name: 'Expérience réflexion',
    category: 'Réflexion',
    description: 'Des énigmes où chaque décision compte.',
    status: 'etude',
  },
]