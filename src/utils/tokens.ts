export const readToken = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()