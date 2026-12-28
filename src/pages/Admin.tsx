import { useState } from 'react'
import type { FormEvent } from 'react'
import { useDB, mutate, uid, getPass, setPass, resetToDefault } from '../store'

type Props = { dark: boolean; setDark: (v: boolean) => void }

export default function Admin({ dark, setDark }: Props) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('cafe.menu.authed') === '1')

  if (!authed)
    return (
      <Login
        onSuccess={() => {
          sessionStorage.setItem('cafe.menu.authed', '1')
          setAuthed(true)
        }}
      />
    )

  return (
    <Panel
      dark={dark}
      setDark={setDark}
      onLogout={() => {
        sessionStorage.removeItem('cafe.menu.authed')
        setAuthed(false)
      }}
    />
  )
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [val, setVal] = useState('')
  const [err, setErr] = useState(false)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (val === getPass()) onSuccess()
    else setErr(true)
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="lock">🔒</div>
        <h2>دخول المالك</h2>
        <p>هذه اللوحة خاصة بإدارة الكافيه</p>
        <input
          autoFocus
          type="password"
          value={val}
          onChange={e => {
            setVal(e.target.value)
            setErr(false)
          }}
          placeholder="كلمة المرور"
        />
        {err && <small className="err">كلمة المرور غير صحيحة</small>}
        <button className="btn-primary" type="submit">
          دخول
        </button>
        <small className="hint">كلمة المرور الافتراضية: 1234</small>
        <a className="back-link" href="#/">
          ← العودة للموقع
        </a>
      </form>
    </div>
  )
}

function Panel({
  dark,
  setDark,
  onLogout,
}: {
  dark: boolean
  setDark: (v: boolean) => void
  onLogout: () => void
}) {
  const db = useDB()
  const [tab, setTab] = useState<'products' | 'cats' | 'settings'>('products')

  return (
    <div className="app-shell">
      <header className="admin-header">
        <div>
          <h1>لوحة تحكم {db.settings.cafeName}</h1>
          <a href="#/" className="back-link">
            ← عرض الموقع
          </a>
        </div>
        <div className="floating-controls light">
          <button className="icon-btn" onClick={() => setDark(!dark)} title="تبديل الوضع">
            {dark ? '☀️' : '🌙'}
          </button>
          <button className="icon-btn" onClick={onLogout} title="تسجيل الخروج">
            🚪
          </button>
        </div>
      </header>

      <nav className="tabs-row">
        <button className={`tab${tab === 'products' ? ' active' : ''}`} onClick={() => setTab('products')}>
          📦 المنتجات
        </button>
        <button className={`tab${tab === 'cats' ? ' active' : ''}`} onClick={() => setTab('cats')}>
          🗂️ التصنيفات
        </button>
        <button className={`tab${tab === 'settings' ? ' active' : ''}`} onClick={() => setTab('settings')}>
          ⚙️ الإعدادات
        </button>
      </nav>

      <main className="content">
        {tab === 'products' && <ProductsTab />}
        {tab === 'cats' && <CatsTab />}
        {tab === 'settings' && <SettingsTab onLogout={onLogout} />}
      </main>
    </div>
  )
}

function ProductsTab() {
  const db = useDB()
  const firstCat = db.categories[0]?.id ?? ''
  const [np, setNp] = useState({ name: '', price: '', catId: firstCat, desc: '', emoji: '☕', img: '' })

  const add = () => {
    const catId = db.categories.some(c => c.id === np.catId) ? np.catId : firstCat
    if (!np.name.trim() || !catId || !np.price) {
      alert('أدخل الاسم والتصنيف والسعر على الأقل')
      return
    }
    mutate(d => {
      d.products.push({
        id: uid(),
        categoryId: catId,
        name: np.name.trim(),
        price: Number(np.price),
        desc: np.desc.trim(),
        emoji: np.emoji.trim() || '✨',
        img: np.img.trim(),
        available: true,
      })
    })
    setNp({ name: '', price: '', catId: firstCat, desc: '', emoji: '☕', img: '' })
  }

  return (
    <>
      <section className="admin-card">
        <h3>إضافة منتج</h3>
        <div className="admin-form-grid">
          <label>
            الاسم
            <input value={np.name} onChange={e => setNp({ ...np, name: e.target.value })} placeholder="مثال: لاتيه" />
          </label>
          <label>
            السعر
            <input dir="ltr" type="number" min="0" value={np.price} onChange={e => setNp({ ...np, price: e.target.value })} placeholder="5000" />
          </label>
          <label>
            التصنيف
            <select value={np.catId} onChange={e => setNp({ ...np, catId: e.target.value })}>
              {db.categories.map(c => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            الأيقونة
            <select value={np.emoji} onChange={e => setNp({ ...np, emoji: e.target.value })}>
              {['☕', '🥛', '🍫', '🧊', '🫖', '🍪', '🍰', '🧁', '🍩', '🥐', '🥯', '🥮', '✨'].map(x => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <label className="span2">
            الوصف (اختياري)
            <input value={np.desc} onChange={e => setNp({ ...np, desc: e.target.value })} placeholder="وصف قصير" />
          </label>
          <label className="span2">
            الصورة
            <input
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0]
                if (!file) return setNp({ ...np, img: '' })
                const reader = new FileReader()
                reader.onload = () => setNp({ ...np, img: reader.result as string })
                reader.readAsDataURL(file)
              }}
            />
            {np.img && <img src={np.img} alt="" style={{ maxWidth: '100%', height: 'auto', borderRadius: 4, marginTop: 8, display: 'block' }} />}
          </label>
        </div>
        <button className="btn-primary" onClick={add}>
          + إضافة المنتج
        </button>
      </section>

      {db.categories.map(cat => {
        const items = db.products.filter(p => p.categoryId === cat.id)
        if (!items.length) return null
        return (
          <section key={cat.id} className="admin-card">
            <h3>
              {cat.emoji} {cat.name}
            </h3>
            {items.map(p => (
              <div key={p.id} className={`admin-row${p.available ? '' : ' off'}`}>
                <span className="row-name">
                  {p.emoji} {p.name}
                </span>
                <label className="price-field">
                  <input
                    dir="ltr"
                    type="number"
                    min="0"
                    value={p.price}
                    onChange={e =>
                      mutate(d => {
                        const t = d.products.find(x => x.id === p.id)
                        if (t) t.price = Number(e.target.value) || 0
                      })
                    }
                  />
                  <small>{db.settings.currency}</small>
                </label>
                <button
                  className={`toggle-btn${p.available ? '' : ' off'}`}
                  onClick={() =>
                    mutate(d => {
                      const t = d.products.find(x => x.id === p.id)
                      if (t) t.available = !t.available
                    })
                  }
                >
                  {p.available ? 'متوفر' : 'غير متوفر'}
                </button>
                <button
                  className="del-btn"
                  onClick={() => {
                    if (confirm(`حذف «${p.name}»؟`))
                      mutate(d => {
                        d.products = d.products.filter(x => x.id !== p.id)
                      })
                  }}
                >
                  حذف
                </button>
              </div>
            ))}
          </section>
        )
      })}
    </>
  )
}

function CatsTab() {
  const db = useDB()
  const [n, setN] = useState({ name: '', emoji: '☕' })

  const add = () => {
    if (!n.name.trim()) return
    mutate(d => {
      d.categories.push({ id: uid(), name: n.name.trim(), emoji: n.emoji.trim() || '🗂️', order: d.categories.length })
    })
    setN({ name: '', emoji: '☕' })
  }

  const del = (id: string) => {
    if (db.categories.length === 1) {
      alert('لا يمكن حذف آخر تصنيف')
      return
    }
    if (!confirm('حذف التصنيف؟ سيتم نقل منتجاته إلى أول تصنيف.')) return
    mutate(d => {
      const others = d.categories.filter(c => c.id !== id)
      const fb = others[0].id
      d.products.forEach(p => {
        if (p.categoryId === id) p.categoryId = fb
      })
      d.categories = others
    })
  }

  return (
    <>
      <section className="admin-card">
        <h3>إضافة تصنيف</h3>
        <div className="admin-form-grid">
          <label>
            الاسم
            <input value={n.name} onChange={e => setN({ ...n, name: e.target.value })} placeholder="مثال: مشروبات باردة" />
          </label>
          <label>
            الأيقونة
            <select value={n.emoji} onChange={e => setN({ ...n, emoji: e.target.value })}>
              {['☕', '🧊', '🍰', '🥪', '🍟', '🍹', '🥤', '🫓', '🗂️'].map(x => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button className="btn-primary" onClick={add}>
          + إضافة التصنيف
        </button>
      </section>

      <section className="admin-card">
        <h3>التصنيفات الحالية</h3>
        {db.categories.map(c => (
          <div key={c.id} className="admin-row">
            <input
              value={c.name}
              onChange={e =>
                mutate(d => {
                  const t = d.categories.find(x => x.id === c.id)
                  if (t) t.name = e.target.value
                })
              }
            />
            <span>{c.emoji}</span>
            <span className="row-count">{db.products.filter(p => p.categoryId === c.id).length} منتج</span>
            <button className="del-btn" onClick={() => del(c.id)}>
              حذف
            </button>
          </div>
        ))}
      </section>
    </>
  )
}

function SettingsTab({ onLogout }: { onLogout: () => void }) {
  const db = useDB()
  const s = db.settings
  const [pw, setPw] = useState('')
  const [saved, setSaved] = useState(false)

  const upd = (k: keyof Settings, v: string) =>
    mutate(d => {
      ;(d.settings as unknown as Record<string, string>)[k] = v
    })

  return (
    <>
      <section className="admin-card">
        <h3>بيانات الكافيه</h3>
        <div className="admin-form-grid">
          <label>
            اسم الكافيه
            <input value={s.cafeName} onChange={e => upd('cafeName', e.target.value)} />
          </label>
          <label>
            الشعار
            <input value={s.slogan} onChange={e => upd('slogan', e.target.value)} />
          </label>
          <label>
            رمز العملة
            <input value={s.currency} onChange={e => upd('currency', e.target.value)} />
          </label>
          <label>
            رقم واتساب الطلبات (بترميز الدولة)
            <input dir="ltr" value={s.whatsapp} placeholder="9639XXXXXXXX" onChange={e => upd('whatsapp', e.target.value.replace(/[^0-9+]/g, ''))} />
          </label>
        </div>
      </section>

      <section className="admin-card">
        <h3>كلمة مرور اللوحة</h3>
        <div className="pw-row">
          <input dir="ltr" type="password" value={pw} onChange={e => { setPw(e.target.value); setSaved(false) }} placeholder="كلمة مرور جديدة" />
          <button className="btn-primary small" disabled={!pw} onClick={() => { setPass(pw); setSaved(true) }}>
            حفظ
          </button>
          {saved && <small className="hint">تم الحفظ ✓</small>}
        </div>
        <p className="hint">لوحة التحكم تظهر للزبائن عبر رمز 🔒 في أعلى الموقع — غيّر كلمة المرور قبل نشرها.</p>
      </section>

      <section className="admin-card">
        <h3 className="danger-title">منطقة الخطر</h3>
        <button
          className="del-btn wide"
          onClick={() => {
            if (confirm('استعادة البيانات الافتراضية؟ ستفقد كل التعديلات.')) {
              resetToDefault()
              onLogout()
            }
          }}
        >
          استعادة البيانات الافتراضية
        </button>
      </section>
    </>
  )
}
