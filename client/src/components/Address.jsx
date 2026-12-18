import { useState } from 'react'
import { MapPin, Plus } from 'lucide-react'
import { Dialog } from './Common'
const initial = [
  { name: 'Aarav Mehta', street: '21 Park Avenue, Indiranagar', city: 'Bengaluru', pin: '560038' },
  { name: 'Aarav Mehta', street: '18 Lake Road, HSR Layout', city: 'Bengaluru', pin: '560102' },
]
export default function Address() {
  const [addresses, set] = useState(initial)
  const [active, select] = useState(initial[0])
  const [dialog, show] = useState('')
  function save(e) {
    e.preventDefault()
    const next = Object.fromEntries(new FormData(e.currentTarget))
    set([...addresses, next])
    select(next)
    show('')
  }
  function details(a) {
    return (
      <div className="text-left">
        <strong>{a.name}</strong>
        <p className="muted mt-1">
          {a.street}
          <br />
          {a.city} – {a.pin}
        </p>
      </div>
    )
  }
  return (
    <section className="panel">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2>Delivery address</h2>
        <button className="link" onClick={() => show('Choose address')}>
          Change
        </button>
      </div>
      <div className="flex gap-3 items-start">
        <MapPin size={20} className="shrink-0 text-brand" />
        {details(active)}
      </div>
      {dialog && (
        <Dialog title={dialog} close={() => show('')}>
          {dialog === 'Choose address' ? (
            <div className="grid gap-3">
              {addresses.map((a, i) => (
                <button
                  className="choice"
                  key={i}
                  aria-pressed={active === a}
                  onClick={() => {
                    select(a)
                    show('')
                  }}
                >
                  {details(a)}
                </button>
              ))}
              <button className="btn" onClick={() => show('Add address')}>
                <Plus size={18} />
                Add address
              </button>
            </div>
          ) : (
            <form className="grid gap-4" onSubmit={save} autoComplete="off">
              <p className="muted">Use a fictional delivery address for this demo.</p>
              {Object.entries({
                name: 'Full name',
                street: 'House number and street',
                city: 'City',
                pin: 'PIN code',
              }).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    className="field"
                    required
                    name={key}
                    maxLength={key === 'pin' ? 6 : 90}
                    inputMode={key === 'pin' ? 'numeric' : 'text'}
                    pattern={key === 'pin' ? '[1-9][0-9]{5}' : '.*\\S.*'}
                  />
                </label>
              ))}
              <button className="btn">Use this address</button>
            </form>
          )}
        </Dialog>
      )}
    </section>
  )
}
