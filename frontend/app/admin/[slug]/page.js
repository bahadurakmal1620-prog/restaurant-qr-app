"use client"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import axios from "axios"
import { QRCodeSVG } from "qrcode.react"

export default function ManageMenu() {
  const { slug } = useParams()
  const [restaurant, setRestaurant] = useState(null)
  const [categories, setCategories] = useState([])
  const [categoryName, setCategoryName] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [itemName, setItemName] = useState("")
  const [itemDescription, setItemDescription] = useState("")
  const [itemPrice, setItemPrice] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    fetchRestaurant()
  }, [])

  const fetchRestaurant = async () => {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/restaurants/${slug}`)
    setRestaurant(res.data)
    fetchCategories(res.data.id)
  }

  const fetchCategories = async (restaurantId) => {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/categories/${restaurantId}`)
    setCategories(res.data)
  }

  const addCategory = async () => {
    await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/categories`, {
      restaurant_id: restaurant.id,
      name: categoryName,
    })
    setCategoryName("")
    fetchCategories(restaurant.id)
    setMessage("Category added!")
  }

  const addItem = async () => {
    await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/items`, {
      category_id: selectedCategory,
      name: itemName,
      description: itemDescription,
      price: parseFloat(itemPrice),
    })
    setItemName("")
    setItemDescription("")
    setItemPrice("")
    setMessage("Item added!")
  }

  if (!restaurant) return <div className="p-8">Loading...</div>

  const menuUrl = `${window.location.origin}/menu/${slug}`

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">{restaurant.name}</h1>
        <p className="text-gray-500 mb-8">Manage your menu</p>

        {/* QR Code */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6 flex flex-col items-center">
          <h2 className="text-lg font-semibold mb-4">Your QR Code</h2>
          <QRCodeSVG value={menuUrl} size={200} />
          <p className="text-sm text-gray-400 mt-4">Customers scan this to view your menu</p>
          <p className="text-xs text-gray-400 mt-1">{menuUrl}</p>
        </div>

        {/* Add Category */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
          <h2 className="text-lg font-semibold mb-4">Add Category</h2>
          <div className="flex gap-2">
            <input
              className="flex-1 border rounded-lg px-4 py-2"
              placeholder="e.g. Burgers, Drinks"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
            />
            <button
              onClick={addCategory}
              className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
            >
              Add
            </button>
          </div>
        </div>

        {/* Add Item */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
          <h2 className="text-lg font-semibold mb-4">Add Menu Item</h2>
          <select
            className="w-full border rounded-lg px-4 py-2 mb-3"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <input
            className="w-full border rounded-lg px-4 py-2 mb-3"
            placeholder="Item name"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
          />
          <input
            className="w-full border rounded-lg px-4 py-2 mb-3"
            placeholder="Description (optional)"
            value={itemDescription}
            onChange={(e) => setItemDescription(e.target.value)}
          />
          <input
            className="w-full border rounded-lg px-4 py-2 mb-3"
            placeholder="Price (e.g. 599)"
            value={itemPrice}
            onChange={(e) => setItemPrice(e.target.value)}
          />
          <button
            onClick={addItem}
            className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800"
          >
            Add Item
          </button>
        </div>

        {message && <p className="text-green-600 text-sm mb-4">{message}</p>}

        {/* Categories List */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Your Categories</h2>
          {categories.length === 0 && <p className="text-gray-400">No categories yet.</p>}
          {categories.map((cat) => (
            <div key={cat.id} className="py-2 border-b last:border-0">
              <p className="font-medium">{cat.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}