type Props = {
  size?: number
  className?: string

  variant?: 'solid' | 'outline'
  bronze?: boolean

  decorative?: boolean
}

export function Logo({ size = 40, className = '', variant = 'solid', bronze = true, decorative = false }: Props) {
  const dot = bronze ? '#9C8464' : 'currentColor'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      {...(decorative
        ? { 'aria-hidden': true as const }
        : { role: 'img' as const, 'aria-label': '余地 YUDAVID 标志' })}
      style={{ display: 'block', flexShrink: 0 }}
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square">
        <line x1="16" y1="16" x2="86" y2="16" />
        <line x1="16" y1="16" x2="16" y2="104" />
        <line x1="16" y1="104" x2="104" y2="104" />
        <line x1="104" y1="104" x2="104" y2="34" />
      </g>
      <rect
        x="94" y="6" width="10" height="10"
        fill={variant === 'solid' ? dot : 'none'}
        stroke={variant === 'outline' ? 'currentColor' : 'none'}
        strokeWidth={variant === 'outline' ? 1.5 : undefined}
      />
    </svg>
  )
}
