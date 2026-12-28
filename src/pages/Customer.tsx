import { useState } from 'react'
import { useDB } from '../store'

type Props = { dark: boolean; setDark: (v: boolean) => void }

export default function Customer({ dark, setDark }: Props) {
  const db = useDB()
  const [activeCat, setActiveCat] = useState('all')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpen] = useState(false)

  const cats = [...db.categories].sort((a, b) => a.order - b.order)
  const products = db.products.filter(p => activeCat === 'all' || p.categoryId === activeCat)

  const fmt = (n: number) => `${n.toLocaleString('en-US')} ${db.settings.currency}`
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = Object.entries(cart).reduce((sum, [id, q]) => {
    const p = db.products.find(x => x.id === id)
    return sum + (p ? p.price * q : 0)
  }, 0)

  const addItem = (id: string) => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }))
  const decItem = (id: string) =>
    setCart(c => {
      const next = { ...c }
      if ((next[id] || 0) <= 1) delete next[id]
      else next[id]--
      return next
    })

  const waMessage = () => {
    const lines = Object.entries(cart)
      .map(([id, q]) => {
        const p = db.products.find(x => x.id === id)
        return p ? `• ${p.name} × ${q} = ${fmt(p.price * q)}` : ''
      })
      .filter(Boolean)
    return `طلب جديد من ${db.settings.cafeName}:\n${lines.join('\n')}\nالإجمالي: ${fmt(total)}`
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-top">
          <div className="brand-logo">☕ {db.settings.cafeName}</div>
          <div className="floating-controls">
            <button className="icon-btn" onClick={() => setDark(!dark)} title="تبديل الوضع">
              {dark ? '☀️' : '🌙'}
            </button>
            <a className="icon-btn" href="#/admin" title="دخول المالك">
              🔒
            </a>
          </div>
        </div>
        <h1 className="hero-slogan">{db.settings.slogan}</h1>
        <p className="hero-sub">استعرض القائمة وأضف طلبك</p>
      </header>

      <nav className="tabs-row">
        <button className={`tab${activeCat === 'all' ? ' active' : ''}`} onClick={() => setActiveCat('all')}>
          ✨ الكل
        </button>
        {cats.map(c => (
          <button
            key={c.id}
            className={`tab${activeCat === c.id ? ' active' : ''}`}
            onClick={() => setActiveCat(c.id)}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </nav>

      <main className="content">
        {products.length === 0 ? (
          <p className="empty">لا توجد منتجات في هذا القسم</p>
        ) : (
          <div className="items-grid">
            {products.map(p => {
              const cat = cats.find(c => c.id === p.categoryId)
              const qty = cart[p.id] || 0
              return (
                <article key={p.id} className={`product-card${p.available ? '' : ' off'}`}>
                  <div className="product-img-wrap">
                    {p.img ? (
                      <img className="product-img" src={p.img} alt={p.name} />
                    ) : (
                      <div className="product-emoji">{cat?.emoji ?? '☕'}</div>
                    )}
                  </div>
                  <div className="product-title">{p.name}</div>
                  {p.desc && <p className="product-desc">{p.desc}</p>}
                  <footer className="product-footer">
                    <span className="product-price">{fmt(p.price)}</span>
                    {!p.available ? (
                      <span className="unavail">غير متوفر</span>
                    ) : qty === 0 ? (
                      <button className="add-btn" onClick={() => addItem(p.id)}>
                        + أضف
                      </button>
                    ) : (
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => decItem(p.id)}>
                          −
                        </button>
                        <span>{qty}</span>
                        <button className="qty-btn" onClick={() => addItem(p.id)}>
                          +
                        </button>
                      </div>
                    )}
                  </footer>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {cartCount > 0 && (
        <button className="bottom-cart-bar" onClick={() => setCartOpen(true)}>
          <span>🛒 {cartCount} منتج</span>
          <b>{fmt(total)}</b>
        </button>
      )}

      {cartOpen && (
        <div className="modal-overlay bottom-sheet-mode" onClick={() => setCartOpen(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>سلة طلباتك</h3>
              <button className="close-modal" onClick={() => setCartOpen(false)}>
                ✕
              </button>
            </div>
            <div className="cart-list">
              {Object.entries(cart).map(([id, q]) => {
                const p = db.products.find(x => x.id === id)
                if (!p) return null
                return (
                  <div key={id} className="cart-item-row">
                    <div>
                      <b>{p.name}</b>
                      <small>
                        {fmt(p.price)} × {q}
                      </small>
                    </div>
                    <div className="qty-controls">
                      <button className="qty-btn" onClick={() => decItem(id)}>
                        −
                      </button>
                      <span>{q}</span>
                      <button className="qty-btn" onClick={() => addItem(id)}>
                        +
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="cart-total">
              <span>الإجمالي</span>
              <b>{fmt(total)}</b>
            </div>
            {db.settings.whatsapp ? (
              <a
                className="btn-primary"
                target="_blank"
                rel="noreferrer"
                href={`https://wa.me/${db.settings.whatsapp}?text=${encodeURIComponent(waMessage())}`}
              >
                إرسال الطلب عبر واتساب
              </a>
            ) : (
              <button className="btn-primary" disabled>
                لم يُضبط رقم واتساب للطلبات بعد
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
