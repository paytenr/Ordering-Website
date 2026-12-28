import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabase'
import './Admin.css'

const statuses = ['PENDING', 'READY', 'COMPLETED', 'CANCELLED']

export default function AdminPage() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [message, setMessage] = useState('')

  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase()
  const isAdmin = Boolean(
    adminEmail &&
    session?.user?.email &&
    session.user.email.trim().toLowerCase() === adminEmail
  )

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!isAdmin || !supabase) return

    async function loadOrders() {
      setLoading(true)
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('pickup_date', { ascending: true })

      if (error) {
        setMessage(error.message)
      } else {
        setOrders(data || [])
      }
      setLoading(false)
    }

    loadOrders()

    const channel = supabase
      .channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, loadOrders)
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [isAdmin])

  async function signIn(event) {
    event.preventDefault()
    setMessage('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
    setLoading(false)
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  async function updateStatus(orderId, status) {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status } : order))
    )

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)

    if (error) {
      setMessage(error.message)
    }
  }

  async function deleteOrder(order) {
    const customerName = order.name || 'this customer'
    if (!window.confirm(`Delete the order for ${customerName}? This cannot be undone.`)) {
      return
    }

    setLoading(true)
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', order.id)

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    setOrders((current) => current.filter((item) => item.id !== order.id))
    setMessage('')
    setLoading(false)
  }

  const visibleOrders = orders.filter((order) => {
    const matchesStatus = filter === 'ALL' || order.status === filter
    const text = `${order.name || ''} ${order.phone || ''} ${order.email || ''}`.toLowerCase()
    return matchesStatus && text.includes(search.toLowerCase())
  })

  const counts = statuses.reduce((total, status) => {
    total[status] = orders.filter((order) => order.status === status).length
    return total
  }, {})

  function formatPickupDate(value) {
    if (!value) return 'Not set'

    const datePart = String(value).slice(0, 10)
    const [year, month, day] = datePart.split('-').map(Number)

    if (!year || !month || !day) return 'Invalid date'

    const date = new Date(year, month - 1, day)
    if (Number.isNaN(date.getTime())) return 'Invalid date'

    return date.toLocaleDateString()
  }

  function formatPaymentPreference(notes) {
    const prefix = 'Payment preference: '
    return typeof notes === 'string' && notes.startsWith(prefix)
      ? notes.slice(prefix.length)
      : 'Not recorded'
  }

  if (!isSupabaseConfigured || !supabase) {
    return (
      <main className="admin-shell">
        <div className="admin-login-card">
          <span className="admin-badge">Admin</span>
          <h1>Configuration required</h1>
          <p>Add the Supabase URL and anon key to the project environment.</p>
        </div>
      </main>
    )
  }

  if (loading && !session) {
    return <main className="admin-shell"><div className="admin-loading">Loading…</div></main>
  }

  if (!session) {
    return (
      <main className="admin-shell">
        <form className="admin-login-card" onSubmit={signIn}>
          <span className="admin-badge">Wendy's Hen House</span>
          <h1>Order dashboard</h1>
          <p>Sign in to view and manage egg orders.</p>
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          {message && <div className="admin-message error">{message}</div>}
          <button type="submit" className="admin-primary">Sign in</button>
        </form>
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="admin-shell">
        <div className="admin-login-card">
          <span className="admin-badge">Access denied</span>
          <h1>This account is not an admin</h1>
          <p>Signed in as {session.user.email}</p>
          <button type="button" className="admin-primary" onClick={signOut}>Sign out</button>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <div>
          <span className="admin-badge">Wendy's Hen House</span>
          <h1>Egg orders</h1>
        </div>
        <button type="button" className="admin-logout" onClick={signOut}>Sign out</button>
      </header>

      <section className="admin-stats" aria-label="Order totals">
        <article><span>All orders</span><strong>{orders.length}</strong></article>
        <article><span>Pending</span><strong>{counts.PENDING || 0}</strong></article>
        <article><span>Ready</span><strong>{counts.READY || 0}</strong></article>
        <article><span>Completed</span><strong>{counts.COMPLETED || 0}</strong></article>
      </section>

      <section className="admin-controls">
        <div className="admin-filters">
          {['ALL', ...statuses].map((status) => (
            <button
              type="button"
              key={status}
              className={filter === status ? 'active' : ''}
              onClick={() => setFilter(status)}
            >
              {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <input
          className="admin-search"
          type="search"
          placeholder="Search name, phone, or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>

      {message && <div className="admin-message error">{message}</div>}

      <section className="order-list">
        {loading ? (
          <div className="empty-orders">Loading orders…</div>
        ) : visibleOrders.length === 0 ? (
          <div className="empty-orders">No orders match this view.</div>
        ) : (
          visibleOrders.map((order) => (
            <article className="order-row" key={order.id}>
              <div className="order-person">
                <div className="order-avatar">{order.name?.charAt(0)?.toUpperCase() || '?'}</div>
                <div>
                  <h2>{order.name || 'Unknown customer'}</h2>
                  <p>{order.phone || 'No phone'}</p>
                  {order.email && <p>{order.email}</p>}
                </div>
              </div>
              <div className="order-detail">
                <span>Quantity</span>
                <strong>{order.dozen_count} dozen</strong>
              </div>
              <div className="order-detail">
                <span>Pickup date</span>
                <strong>{formatPickupDate(order.pickup_date)}</strong>
              </div>
              <div className="order-detail">
                <span>Payment preference</span>
                <strong>{formatPaymentPreference(order.notes)}</strong>
              </div>
              <label className="status-select">
                <span>Status</span>
                <select
                  value={order.status || 'PENDING'}
                  onChange={(event) => updateStatus(order.id, event.target.value)}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="delete-order"
                onClick={() => deleteOrder(order)}
              >
                Delete
              </button>
            </article>
          ))
        )}
      </section>
    </main>
  )
}
