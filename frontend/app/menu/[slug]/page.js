"use client"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import axios from "axios"
import en from "../../../messages/en.json"
import ar from "../../../messages/ar.json"

export default function MenuPage() {
  const { slug } = useParams()
  const [restaurant, setRestaurant] = useState(null)
  const [categories, setCategories] = useState([])
  const [items, setItems] = useState({})
  const [cart, setCart] = useState([])
  const [customerName, setCustomerName] = useState("")
  const [tableNumber, setTableNumber] = useState("")
  const [ordered, setOrdered] = useState(false)
  const [lang, setLang] = useState("en")
  const [activeCategory, setActiveCategory] = useState(null)
  const [showCart, setShowCart] = useState(false)

  const t = lang === "en" ? en : ar

  useEffect(() => { fetchMenu() }, [])

  const fetchMenu = async () => {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/restaurants/${slug}`)
    setRestaurant(res.data)
    const catRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/categories/${res.data.id}`)
    setCategories(catRes.data)
    if (catRes.data.length > 0) setActiveCategory(catRes.data[0].id)
    const itemsMap = {}
    for (const cat of catRes.data) {
      const itemRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/items/${cat.id}`)
      itemsMap[cat.id] = itemRes.data
    }
    setItems(itemsMap)
  }

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) return prev.map((i) => i.id === item.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...item, qty: 1 }]
    })
  }

  const removeFromCart = (itemId) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId)
      if (existing.qty === 1) return prev.filter((i) => i.id !== itemId)
      return prev.map((i) => i.id === itemId ? { ...i, qty: i.qty - 1 } : i)
    })
  }

  const getTotal = () => cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const getCount = () => cart.reduce((sum, i) => sum + i.qty, 0)

  const placeOrder = async () => {
    await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
      restaurant_id: restaurant.id,
      customer_name: customerName,
      table_number: tableNumber,
      items: cart,
      total: getTotal(),
    })
    setOrdered(true)
    setCart([])
    setShowCart(false)
  }

  if (!restaurant) return (
    <div style={{minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9f9f9"}}>
      <p style={{color: "#aaa", fontSize: "14px"}}>{t.loading}</p>
    </div>
  )

  if (ordered) return (
    <div style={{minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9f9f9"}}>
      <div style={{textAlign: "center", padding: "32px"}}>
        <div style={{width: "64px", height: "64px", background: "#111", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px"}}>
          <svg width="28" height="28" fill="none" stroke="#fff" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 style={{fontSize: "22px", fontWeight: "700", color: "#111", marginBottom: "8px"}}>{t.order_placed}</h1>
        <p style={{fontSize: "14px", color: "#999"}}>{t.being_prepared}</p>
      </div>
    </div>
  )

  return (
    <div style={{maxWidth: "480px", margin: "0 auto", minHeight: "100vh", background: "#f9f9f9", direction: lang === "ar" ? "rtl" : "ltr"}}>

      {/* Header */}
      <div style={{background: "#111", padding: "24px 16px 0"}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px"}}>
          <div>
            <h1 style={{color: "#fff", fontSize: "20px", fontWeight: "700"}}>{restaurant.name}</h1>
            <p style={{color: "#888", fontSize: "12px", marginTop: "4px"}}>{t.scan}</p>
          </div>
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            style={{background: "#2a2a2a", color: "#fff", border: "1px solid #444", borderRadius: "20px", padding: "6px 14px", fontSize: "12px", fontWeight: "600", cursor: "pointer"}}
          >
            {lang === "en" ? "العربية" : "English"}
          </button>
        </div>

        {/* Category Tabs */}
        <div style={{display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "0", scrollbarWidth: "none"}}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              style={{
                whiteSpace: "nowrap",
                padding: "8px 16px",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: "600",
                border: "none",
                cursor: "pointer",
                background: activeCategory === cat.id ? "#fff" : "transparent",
                color: activeCategory === cat.id ? "#111" : "#666",
                marginBottom: "12px"
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <div style={{padding: "16px", paddingBottom: "120px"}}>
        {categories
          .filter((cat) => cat.id === activeCategory)
          .map((cat) => (
            <div key={cat.id}>
              {(items[cat.id] || []).map((item) => (
                <div
                  key={item.id}
                  style={{background: "#fff", borderRadius: "14px", padding: "14px", display: "flex", gap: "12px", alignItems: "center", marginBottom: "10px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)"}}
                >
                  <div style={{width: "52px", height: "52px", background: "#111", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "20px", fontWeight: "700", flexShrink: 0}}>
                    {item.name.charAt(0)}
                  </div>
                  <div style={{flex: 1, minWidth: 0}}>
                    <p style={{fontSize: "14px", fontWeight: "600", color: "#111"}}>{item.name}</p>
                    {item.description && (
                      <p style={{fontSize: "12px", color: "#999", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>{item.description}</p>
                    )}
                    <p style={{fontSize: "13px", fontWeight: "700", color: "#111", marginTop: "6px"}}>PKR {item.price}</p>
                  </div>
                  <button
                    onClick={() => addToCart(item)}
                    style={{width: "32px", height: "32px", background: "#111", color: "#fff", border: "none", borderRadius: "8px", fontSize: "22px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0}}
                  >
                    +
                  </button>
                </div>
              ))}
            </div>
          ))}
      </div>

      {/* Cart Bar */}
      {cart.length > 0 && !showCart && (
        <div style={{position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: "480px", padding: "12px 16px"}}>
          <button
            onClick={() => setShowCart(true)}
            style={{width: "100%", background: "#111", color: "#fff", border: "none", borderRadius: "14px", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer"}}
          >
            <span style={{background: "#2a2a2a", borderRadius: "20px", padding: "4px 12px", fontSize: "12px", fontWeight: "600"}}>
              {getCount()} items
            </span>
            <span style={{fontSize: "14px", fontWeight: "600"}}>{t.place_order}</span>
            <span style={{fontSize: "14px", fontWeight: "700"}}>PKR {getTotal()}</span>
          </button>
        </div>
      )}

      {/* Cart Sheet */}
      {showCart && (
        <div style={{position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 50}}>
          <div style={{background: "#fff", width: "100%", maxWidth: "480px", margin: "0 auto", borderRadius: "20px 20px 0 0", padding: "20px", maxHeight: "85vh", overflowY: "auto"}}>
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px"}}>
              <h2 style={{fontSize: "18px", fontWeight: "700", color: "#111"}}>Your Order</h2>
              <button onClick={() => setShowCart(false)} style={{background: "#f5f5f5", border: "none", width: "32px", height: "32px", borderRadius: "50%", fontSize: "18px", color: "#666", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center"}}>×</button>
            </div>

            {cart.map((item) => (
              <div key={item.id} style={{display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f5f5f5"}}>
                <div>
                  <p style={{fontSize: "14px", fontWeight: "600", color: "#111"}}>{item.name}</p>
                  <p style={{fontSize: "12px", color: "#999", marginTop: "2px"}}>PKR {item.price} each</p>
                </div>
                <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
                  <button onClick={() => removeFromCart(item.id)} style={{width: "28px", height: "28px", background: "#f5f5f5", border: "none", borderRadius: "50%", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center"}}>−</button>
                  <span style={{fontSize: "14px", fontWeight: "600", minWidth: "16px", textAlign: "center"}}>{item.qty}</span>
                  <button onClick={() => addToCart(item)} style={{width: "28px", height: "28px", background: "#111", color: "#fff", border: "none", borderRadius: "50%", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center"}}>+</button>
                </div>
              </div>
            ))}

            <div style={{display: "flex", justifyContent: "space-between", padding: "14px 0", marginBottom: "12px"}}>
              <span style={{fontSize: "16px", fontWeight: "700", color: "#111"}}>Total</span>
              <span style={{fontSize: "16px", fontWeight: "700", color: "#111"}}>PKR {getTotal()}</span>
            </div>

            <input
              style={{width: "100%", border: "1.5px solid #eee", borderRadius: "10px", padding: "12px 14px", fontSize: "14px", outline: "none", marginBottom: "10px"}}
              placeholder={t.your_name}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <input
              style={{width: "100%", border: "1.5px solid #eee", borderRadius: "10px", padding: "12px 14px", fontSize: "14px", outline: "none", marginBottom: "16px"}}
              placeholder={t.table_number}
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
            />

            <button
              onClick={placeOrder}
              style={{width: "100%", background: "#111", color: "#fff", border: "none", borderRadius: "12px", padding: "15px", fontSize: "15px", fontWeight: "700", cursor: "pointer"}}
            >
              {t.place_order} · PKR {getTotal()}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}