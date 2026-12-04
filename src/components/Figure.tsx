type Props = {
  caption: string
  children?: React.ReactNode
  label?: string

  bare?: boolean
}

export function Figure({ caption, children, label, bare }: Props) {
  return (
    <figure className="figure">
      {bare ? children : <div className="figure__plate">{children}</div>}
      <figcaption>
        {label && <span className="figure__label">{label} — </span>}
        {caption}
      </figcaption>
    </figure>
  )
}
