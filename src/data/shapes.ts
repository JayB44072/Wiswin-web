// Les deux vignettes flottantes de chaque concept (clé = id du concept).
import type { ComponentType } from 'react'
import {
  ClockChip, CoinChip, GrowthChip, IdeaChip, PencilChip, PuzzleChip, TalkChip, TeamChip, VersusChip, XpChip,
} from '../components/concept/Chips'

export const SHAPES: Record<string, [ComponentType, ComponentType]> = {
  argent: [CoinChip, GrowthChip],
  intelligence: [PuzzleChip, IdeaChip],
  confrontation: [ClockChip, VersusChip],
  equipes: [TeamChip, VersusChip],
  communaute: [TalkChip, TeamChip],
  creation: [PencilChip, PuzzleChip],
  progression: [XpChip, GrowthChip],
  depassement: [IdeaChip, XpChip],
}