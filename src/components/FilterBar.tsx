type Props<T extends string> = {
  categories: readonly T[]
  active: T | '全部'
  onChange: (value: T | '全部') => void
}

export function FilterBar<T extends string>({ categories, active, onChange }: Props<T>) {
  return (
    <div className="filterbar" role="group" aria-label="按分类筛选">
      {(['全部', ...categories] as const).map((cat) => (
        <button
          key={cat}
          type="button"
          className={`filterbar__btn${active === cat ? ' is-active' : ''}`}
          aria-pressed={active === cat}
          onClick={() => onChange(cat as T | '全部')}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}
