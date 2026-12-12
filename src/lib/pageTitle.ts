type TitleListener = (pathname: string, title: string) => void

const listeners = new Set<TitleListener>()
let ownerPath = ''
let ownerTitle = ''

export function setPageTitle(pathname: string, title: string) {
  ownerPath = pathname
  ownerTitle = title
  document.title = title
  listeners.forEach((listener) => listener(pathname, title))
}

export function customTitle(pathname: string): string {
  return ownerPath === pathname ? ownerTitle : ''
}

export function subscribeTitle(listener: TitleListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
