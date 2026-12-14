import { createContext, useContext } from 'react'

export const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

export function bisa(hak, menu, tulis) {
  const h = hak?.[menu]
  return !!h && (!tulis || h === 'w')
}
