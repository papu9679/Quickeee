import { useEffect, useState } from 'react'
import { loadCatalog } from './api/store'
import { ShopProvider, useShop } from './state/Store'
import Header from './components/Header'
import Shop from './pages/Shop'
import Bag from './pages/Bag'
import Checkout from './pages/Checkout'
import Coupons from './pages/Coupons'
import Success from './pages/Success'

const current = () => window.location.hash.slice(2)
function Screens() {
  const [page, setPage] = useState(current)
  const [filters, setFilters] = useState({ section: 'Shop' })
  const { navigate } = useShop()
  useEffect(() => {
    const change = () => {
      setPage(current())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  function filter(next) {
    setFilters({ section: 'Shop', ...next })
    navigate('')
  }
  const pages = {
    bag: <Bag />,
    coupons: <Coupons />,
    checkout: <Checkout />,
    success: <Success reset={() => filter({})} />,
  }
  return (
    <>
      <Header filters={filters} filter={filter} page={page} />
      {Object.hasOwn(pages, page) ? pages[page] : <Shop filters={filters} filter={filter} />}
    </>
  )
}
export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  function load() {
    setError(false)
    loadCatalog()
      .then(setData)
      .catch(() => setError(true))
  }
  useEffect(load, [])
  if (error)
    return (
      <main className="wrap py-20 text-center">
        <h2>Couldn’t load sneakers</h2>
        <p className="muted my-4">Check that the store is running and try again.</p>
        <button className="btn" onClick={load}>
          Try again
        </button>
      </main>
    )
  if (!data)
    return (
      <main className="wrap animate-pulse" role="status" aria-label="Loading sneakers">
        <div className="h-80 rounded-2xl bg-neutral-100 my-10" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div className="aspect-square bg-neutral-100 rounded-xl" key={n} />
          ))}
        </div>
      </main>
    )
  return (
    <ShopProvider catalog={data}>
      <Screens />
    </ShopProvider>
  )
}
