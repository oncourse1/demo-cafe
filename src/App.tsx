import { useEffect, useState } from 'react'
import Customer from './pages/Customer'
import Admin from './pages/Admin'

function getRoute() {
  return window.location.hash.startsWith('#/admin') ? 'admin' : 'home'
}

export default function App() {
  const [route, setRoute] = useState(getRoute)
  const [dark, setDark] = useState(() => localStorage.getItem('cafe.menu.dark') === '1')

  useEffect(() => {
    const on = () => setRoute(getRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('dark-mode', dark)
    localStorage.setItem('cafe.menu.dark', dark ? '1' : '0')
  }, [dark])

  return route === 'admin' ? (
    <Admin dark={dark} setDark={setDark} />
  ) : (
    <Customer dark={dark} setDark={setDark} />
  )
}
