import { Search, Heart, ShoppingBag, Menu, ChevronDown, Truck, X } from 'lucide-react'
import { useState } from 'react'
import { useShop } from '../state/Store'
import { Dialog } from './Common'
export default function Header({ filters, filter, page }) {
  const { bill, wishes, navigate, catalog } = useShop()
  const [panel, setPanel] = useState('')
  const close = () => setPanel('')
  function select(next) {
    close()
    filter(next)
  }
  const links = (
    <>
      <button
        className={!page && filters.section === 'Shop' ? 'active' : ''}
        onClick={() => select({})}
      >
        Shop
      </button>
      <button
        className={!page && filters.section === 'New arrivals' ? 'active' : ''}
        onClick={() => select({ section: 'New arrivals' })}
      >
        New arrivals
      </button>
      <button className="flex gap-1 items-center" onClick={() => setPanel('Brands')}>
        Brands <ChevronDown size={15} />
      </button>
      <button className="text-red-600" onClick={() => select({ section: 'Sale' })}>
        Sale
      </button>
    </>
  )
  function search(e) {
    e.preventDefault()
    select({ query: new FormData(e.currentTarget).get('q').trim() })
  }
  const searchForm = (
    <form
      key={filters.query}
      onSubmit={search}
      className="flex items-center bg-neutral-100 rounded-full px-4 h-11 gap-2"
    >
      <button aria-label="Search" type="submit">
        <Search size={19} />
      </button>
      <input
        name="q"
        aria-label="Search sneakers"
        placeholder="Search sneakers"
        className="w-full min-w-0 bg-transparent"
        defaultValue={filters.query}
        autoFocus={panel === 'Search'}
      />
      {filters.query && (
        <button aria-label="Clear search" type="button" onClick={() => select({})}>
          <X size={16} />
        </button>
      )}
    </form>
  )
  return (
    <header className="border-b border-neutral-100">
      <div className="bg-ink text-white text-[11px] sm:text-xs font-medium tracking-wide flex justify-center items-center gap-2 h-8">
        <Truck size={15} className="text-accent" />
        Free delivery on orders above ₹999
      </div>
      <div className="wrap flex items-center h-17 md:h-20 gap-1 md:gap-5">
        <button
          className="lg:hidden icon -ml-2"
          aria-label="Open menu"
          onClick={() => setPanel('Menu')}
        >
          <Menu />
        </button>
        <button onClick={() => select({})} className="logo" aria-label="SoleShift home">
          <img src="/mark.svg" width="33" alt="" />
          SOLESHIFT
        </button>
        <nav className="hidden lg:flex ml-8 gap-8 font-semibold">{links}</nav>
        <div className="ml-auto hidden md:block w-56">{searchForm}</div>
        <button
          className="icon md:hidden ml-auto"
          aria-label="Open search"
          onClick={() => setPanel('Search')}
        >
          <Search size={21} />
        </button>
        <button
          className="icon relative"
          aria-label={'Wishlist, ' + wishes.length + ' saved'}
          onClick={() => select({ section: 'Wishlist' })}
        >
          <Heart size={22} fill={wishes.length ? 'currentColor' : 'none'} />
        </button>
        <button
          className="flex items-center gap-2 relative font-semibold min-h-11"
          aria-label={'Bag, ' + bill.count + ' items'}
          onClick={() => navigate('bag')}
        >
          <ShoppingBag size={22} />
          <span className="hidden sm:inline">Bag</span>
          <span className="count">{bill.count}</span>
        </button>
      </div>
      {panel && (
        <Dialog title={panel} close={close}>
          {panel === 'Menu' ? (
            <nav className="grid gap-2 text-left font-semibold">{links}</nav>
          ) : panel === 'Search' ? (
            searchForm
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {[...new Set(catalog.products.map((p) => p.brand))].map((brand) => (
                <button key={brand} className="choice" onClick={() => select({ brand })}>
                  {brand}
                </button>
              ))}
            </div>
          )}
        </Dialog>
      )}
    </header>
  )
}
