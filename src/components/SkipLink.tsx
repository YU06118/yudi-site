export function SkipLink() {
  return (
    <a
      href="#main"
      style={{
        position: 'absolute',
        left: '-9999px',
        top: 0,
        zIndex: 1000,
        background: 'var(--paper-3)',
        color: 'var(--ink)',
        padding: '0.6rem 1rem',
        border: '2px solid var(--accent)',
      }}
      onFocus={(e) => { e.currentTarget.style.left = '1rem'; e.currentTarget.style.top = '1rem' }}
      onBlur={(e) => { e.currentTarget.style.left = '-9999px' }}
    >
      跳到主要内容
    </a>
  )
}
