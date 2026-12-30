import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { useMagnetic } from '../../motion/useMagnetic'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface Base {
  variant?: Variant
  size?: Size
  arrow?: boolean
  className?: string
  children: ReactNode
}
type AnchorProps = Base & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Base>
type NativeProps = Base & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Base>
export type ButtonProps = AnchorProps | NativeProps

export default function Button(props: ButtonProps) {
  const wrapRef = useMagnetic<HTMLSpanElement>()
  const { variant = 'primary', size = 'md', arrow = false, className = '', children } = props
  const cls = `btn btn--${variant} btn--${size} ${className}`.trim()
  const content = (
    <>
      <span className="btn__label">{children}</span>
      {arrow && <span className="btn__arrow" aria-hidden="true">→</span>}
    </>
  )

  if (props.href !== undefined) {
    const { variant: _v, size: _s, arrow: _a, className: _c, children: _ch, ...anchor } = props
    return (
      <span ref={wrapRef} className="btn-wrap">
        <a {...anchor} className={cls}>{content}</a>
      </span>
    )
  }
  const { variant: _v, size: _s, arrow: _a, className: _c, children: _ch, ...native } = props
  return (
    <span ref={wrapRef} className="btn-wrap">
      <button type="button" {...native} className={cls}>{content}</button>
    </span>
  )
}