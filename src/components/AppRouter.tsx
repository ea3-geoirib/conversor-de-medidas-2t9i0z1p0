/* Router that works both hosted (http://) and opened from the local
   filesystem (file://). On file:// there is no server to serve nested
   paths, so BrowserRouter cannot resolve a pathname — we use HashRouter
   there. On http(s) the app behaves exactly as before. */
import { BrowserRouter, HashRouter } from 'react-router-dom'
import type { ReactNode } from 'react'

const isFileProtocol = () => typeof window !== 'undefined' && window.location.protocol === 'file:'

export default function AppRouter({ children }: { children: ReactNode }) {
  if (isFileProtocol()) {
    return <HashRouter>{children}</HashRouter>
  }
  return <BrowserRouter>{children}</BrowserRouter>
}
