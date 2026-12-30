import { useTheme } from '../theme/useTheme'

const files = import.meta.glob('../assets/concept/*.{svg,png,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

const baseName = (path: string) => (path.split('/').pop() ?? '').replace(/\.[^.]+$/, '')
const find = (name: string) => Object.entries(files).find(([p]) => baseName(p) === name)?.[1]

interface ConceptArtProps {
  id: string
  alt: string
  label: string
}

export default function ConceptArt({ id, alt, label }: ConceptArtProps) {
  const { theme } = useTheme()
  const src = find(`${id}-${theme}`) ?? find(id)

  if (src) return <img className="art__img" src={src} alt={alt} loading="lazy" decoding="async" />

  return (
    <div className="art__empty" role="img" aria-label={alt}>
      {import.meta.env.DEV && (
        <p>
          Illustration « {label} » à ajouter :<br />
          <code>src/assets/concept/{id}.svg</code>
        </p>
      )}
    </div>
  )
}