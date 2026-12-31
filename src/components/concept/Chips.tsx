// Vignettes flottantes placées autour des cadres de la section Concept.
const Chip = ({ children }: { children: React.ReactNode }) => <svg className="chip__svg" viewBox="0 0 80 80">{children}</svg>

export const PuzzleChip = () => (
  <Chip><path className="a-gold" d="M16 24h16c-6-14 22-14 16 0h16v16c14-6 14 22 0 16v10H16V50c14 6 14-20 0-14z" /></Chip>
)
export const IdeaChip = () => (
  <Chip>
    <path className="a-gold" d="M40 14c-13 0-22 9-22 20 0 8 6 13 9 18l2 6h22l2-6c3-5 9-10 9-18 0-11-9-20-22-20z" />
    <path className="a-stroke" d="M30 65h20M34 72h12M33 36l7 8 7-8M40 44v14" />
  </Chip>
)
export const ClockChip = () => (
  <Chip>
    <circle className="a-accent2" cx="40" cy="44" r="27" />
    <circle className="a-surface" cx="40" cy="44" r="19" />
    <path className="a-stroke" d="M40 44V31M40 44l10 6M34 11h12M40 12v5" />
  </Chip>
)
export const VersusChip = () => (
  <Chip>
    <circle className="a-gold" cx="24" cy="30" r="11" /><path className="a-gold" d="M8 62c0-22 32-22 32 0z" />
    <circle className="a-accent2" cx="57" cy="30" r="11" /><path className="a-accent2" d="M41 62c0-22 32-22 32 0z" />
    <path className="a-stroke" d="M20 72h42M54 66l8 6-8 6" />
  </Chip>
)
export const XpChip = () => (
  <Chip>
    <path className="a-accent2" d="M40 8l28 16v32L40 72 12 56V24z" />
    <text className="a-xp" x="40" y="48">XP</text>
  </Chip>
)
export const GrowthChip = () => (
  <Chip>
    <rect className="a-soft" x="12" y="50" width="13" height="18" rx="4" />
    <rect className="a-accent2" x="33" y="36" width="13" height="32" rx="4" />
    <rect className="a-gold" x="54" y="20" width="13" height="48" rx="4" />
    <path className="a-stroke" d="M12 34c14 2 26-8 42-22M42 12h13v13" />
  </Chip>
)

// Argent, équipes, communauté, création
export const CoinChip = () => (
  <Chip><circle className="a-gold" cx="40" cy="40" r="27" /><circle className="a-stroke" cx="40" cy="40" r="17" /></Chip>
)
export const TeamChip = () => (
  <Chip>
    <circle className="a-accent2" cx="40" cy="22" r="11" /><circle className="a-gold" cx="20" cy="54" r="11" />
    <circle className="a-soft" cx="60" cy="54" r="11" /><path className="a-stroke" d="M34 32l-9 13M46 32l9 13M32 56h16" />
  </Chip>
)
export const TalkChip = () => (
  <Chip>
    <path className="a-accent2" d="M12 16h42v30H30l-12 12V46h-6z" />
    <path className="a-gold" d="M40 36h30v24h-8v10L50 60H40z" />
  </Chip>
)
export const PencilChip = () => (
  <Chip><path className="a-gold" d="M16 52l34-36 14 14-36 34-18 4z" /><path className="a-stroke" d="M45 22l13 13" /></Chip>
)