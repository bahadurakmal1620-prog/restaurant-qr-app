"use client"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import axios from "axios"

export default function OrdersPage() {
  const { slug } = useParams()
  const [restaurant, setRestaurant] = useState(null)
  const [orders, setOrders] = useState([])

  useEffect(() => {
    fetchRestaurant()
  }, [])

  useEffect(() => {
    if (restaurant) {
      fetchOrders()
      const interval = setInterval(fetchOrders, 10000)
      return () => clearInterval(interval)
    }
  }, [restaurant])

  const fetchRestaurant = async () => {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/restaurants/${slug}`)
    setRestaurant(res.data)
  }

  const fetchOrders = async () => {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/orders/${restaurant.id}`)
    setOrders(res.data)
  }

  const updateStatus = async (orderId, status) => {
    await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}`, { status })
    fetchOrders()
  }

  if (!restaurant) return <div className="p-8">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">{restaurant.name}</h1>
        <p className="text-gray-500 mb-8">Incoming Orders (auto-refreshes every 10 seconds)</p>

        {orders.length === 0 && (
          <div className="bg-white p-6 rounded-xl shadow-sm text-center text-gray-400">
            No orders yet.
          </div>
        )}

        {orders.map((order) => (
          <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm mb-4">
            <div className="flex justify-between items-center mb-3">
              <div>
                <p className="font-semibold">{order.customer_name}</p>
                <p className="text-sm text-gray-400">Table {order.table_number}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                order.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                order.status === "preparing" ? "bg-blue-100 text-blue-700" :
                "bg-green-100 text-green-700"
              }`}>
                {order.status}
              </span>
            </div>

            <div className="mb-3">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm py-1 border-b last:border-0">
                  <span>{item.name} x{item.qty}</span>
                  <span>PKR {item.price * item.qty}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <p className="font-semibold">Total: PKR {order.total}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => updateStatus(order.id, "preparing")}
                  className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-600"
                >
                  Preparing
                </button>
                <button
                  onClick={() => updateStatus(order.id, "done")}
                  className="bg-green-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-600"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}