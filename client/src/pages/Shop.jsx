import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  Heart,
  SlidersHorizontal,
  ChevronDown,
  ShoppingBag,
  ArrowDownUp,
} from 'lucide-react'
import { useShop } from '../state/Store'
import { Dialog, ProductImage, Price, Empty } from '../components/Common'
import { discount } from '../../../shared/store'

function SizePicker({ product, close }) {
  const { add } = useShop()
  const [size, setSize] = useState(null)
  return (
    <Dialog title="Choose your size" close={close}>
      <div className="flex items-center gap-4 mb-6">
        <div className="thumb">
          <ProductImage product={product} />
        </div>
        <div>
          <p className="muted">
            {product.brand} · {product.color}
          </p>
          <h3>{product.name}</h3>
          <Price product={product} />
        </div>
      </div>
      <fieldset>
        <legend className="font-bold mb-2">UK size</legend>
        <div className="grid grid-cols-3 gap-2">
          {product.sizes.map((s) => (
            <button key={s} aria-pressed={size === s} className="choice" onClick={() => setSize(s)}>
              UK {s}
            </button>
          ))}
        </div>
      </fieldset>
      <button
        disabled={!size}
        className="btn mt-6 w-full"
        onClick={() => {
          add(product.id, size)
          close()
        }}
      >
        <ShoppingBag size={18} />
        Add to bag
      </button>
    </Dialog>
  )
}
function Card({ product, open }) {
  const { wish, wishes } = useShop()
  const liked = wishes.includes(product.id)
  return (
    <article className="group relative">
      <button
        className="block text-left w-full"
        onClick={open}
        aria-label={'Choose size for ' + product.brand + ' ' + product.name}
      >
        <div className="photo">
          <ProductImage product={product} />
          {product.badge && (
            <span
              className={'badge ' + (product.badge === 'New' ? 'bg-accent' : 'bg-ink text-white')}
            >
              {product.badge}
            </span>
          )}
          <span className="add">
            <Plus size={20} />
          </span>
        </div>
        <div className="mt-3">
          <p className="brand">{product.brand}</p>
          <h3 className="my-1">{product.name}</h3>
          <Price product={product} />
        </div>
      </button>
      <button
        className="favorite"
        onClick={() => wish(product.id)}
        aria-label={'Save ' + product.name}
        aria-pressed={liked}
      >
        <Heart size={19} fill={liked ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}
function Filters({ filters, filter, close }) {
  const { catalog } = useShop()
  const [draft, set] = useState(filters)
  return (
    <Dialog title="Filters" close={close}>
      {['category', 'brand', 'size'].map((field) => (
        <fieldset className="mb-5" key={field}>
          <legend className="font-bold mb-2 capitalize">
            {field === 'size' ? 'UK size' : field}
          </legend>
          <div className="flex flex-wrap gap-2">
            {[...new Set(catalog.products.flatMap((p) => (field === 'size' ? p.sizes : p[field])))]
              .sort((a, b) => (typeof a === 'number' ? a - b : a.localeCompare(b)))
              .map((option) => (
                <button
                  key={option}
                  className="choice"
                  aria-pressed={draft[field] === option}
                  onClick={() => set({ ...draft, [field]: draft[field] === option ? '' : option })}
                >
                  {option}
                </button>
              ))}
          </div>
        </fieldset>
      ))}
      <div className="flex gap-3">
        <button
          className="outline-btn"
          onClick={() => set({ ...filters, category: '', size: '', brand: '' })}
        >
          Reset
        </button>
        <button
          className="btn flex-1"
          onClick={() => {
            filter(draft)
            close()
          }}
        >
          Apply filters
        </button>
      </div>
    </Dialog>
  )
}
const sorts = {
  Featured: () => 0,
  'Price: low to high': (a, b) => a.price - b.price,
  'Price: high to low': (a, b) => b.price - a.price,
  'Biggest discount': (a, b) => discount(b) - discount(a),
}
export default function Shop({ filters, filter }) {
  const { catalog, wishes } = useShop()
  const [selected, pick] = useState(null)
  const [open, setOpen] = useState(false)
  const [sort, setSort] = useState('Featured')
  const { section, brand, category, size, query } = filters
  const items = catalog.products
    .filter(
      (p) =>
        (!brand || p.brand === brand) &&
        (!category || p.category === category) &&
        (!size || p.sizes.includes(size)) &&
        (!query ||
          [p.brand, p.name, p.color, p.category]
            .join(' ')
            .toLowerCase()
            .includes(query.toLowerCase())) &&
        (section !== 'New arrivals' || p.badge === 'New') &&
        (section !== 'Sale' || discount(p) >= 30) &&
        (section !== 'Wishlist' || wishes.includes(p.id)),
    )
    .sort(sorts[sort])
  const all = section === 'Shop' && !query && !brand && !category && !size
  const heading = query
    ? 'Results for “' + query + '”'
    : section === 'Shop'
      ? 'All sneakers'
      : section
  return (
    <main className="wrap pb-16">
      {all && (
        <section className="hero">
          <div className="relative z-10">
            <div className="eyebrow">
              <span />
              New season
            </div>
            <h1>
              Fresh
              <br />
              Drops<span>.</span>
            </h1>
            <button className="btn lime" onClick={() => filter({ section: 'New arrivals' })}>
              Shop new arrivals <ArrowRight size={18} />
            </button>
          </div>
          <button className="hero-link" onClick={() => pick(catalog.products[0])}>
            <span className="size-2 rounded-full bg-accent" />
            Nike Dunk Low <ArrowUpRight size={16} />
          </button>
        </section>
      )}
      <section aria-label="Sneaker collection">
        <div className="flex flex-wrap gap-3 justify-between items-center mt-7 mb-5 md:mt-9 md:mb-6">
          <div className="flex items-baseline gap-3">
            <h2 className="heading break-all">{heading}</h2>
            <span className="muted shrink-0" aria-live="polite">
              {items.length} {items.length === 1 ? 'style' : 'styles'}
            </span>
          </div>
          <div className="flex gap-2 max-sm:w-full">
            <button className="outline-btn flex-1" onClick={() => setOpen(true)}>
              <SlidersHorizontal size={17} />
              Filters
            </button>
            <label className="outline-btn relative flex-1">
              <ArrowDownUp size={16} />
              {sort === 'Featured' ? 'Sort by' : sort}
              <ChevronDown size={16} />
              <select
                aria-label="Sort by"
                className="absolute inset-0 opacity-0 w-full"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                {Object.keys(sorts).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {!all && items.length > 0 && (
          <div className="flex items-center gap-3 flex-wrap mb-5">
            {[brand, category, size && 'UK ' + size, section === 'Sale' && '30% off or more']
              .filter(Boolean)
              .map((v) => (
                <span key={v} className="rounded-full bg-neutral-100 px-3 py-1">
                  {v}
                </span>
              ))}
            <button className="link" onClick={() => filter({})}>
              View all sneakers
            </button>
          </div>
        )}
        {items.length ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-7 sm:gap-x-5 md:gap-y-9">
            {items.map((p) => (
              <Card key={p.id} product={p} open={() => pick(p)} />
            ))}
          </div>
        ) : (
          <Empty
            title={section === 'Wishlist' ? 'No saved pairs here' : 'No sneakers found'}
            description={
              section === 'Wishlist'
                ? 'Tap a heart to save your favourites.'
                : 'Try a different search or clear your filters.'
            }
            action={() => filter({})}
            label="View all sneakers"
          />
        )}
      </section>
      {selected && <SizePicker product={selected} close={() => pick(null)} />}
      {open && <Filters filters={filters} filter={filter} close={() => setOpen(false)} />}
    </main>
  )
}
