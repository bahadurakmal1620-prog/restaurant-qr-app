"use client"
import { useState } from "react"
import axios from "axios"

export default function AdminPage() {
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [message, setMessage] = useState("")

  const createRestaurant = async () => {
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/restaurants`, {
        name,
        slug,
      })
      setMessage(`Restaurant created! Your menu link: /menu/${slug}`)
    } catch (err) {
      setMessage("Error creating restaurant. Slug may already be taken.")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6">Create Your Restaurant</h1>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Restaurant Name</label>
          <input
            className="w-full border rounded-lg px-4 py-2"
            placeholder="e.g. Pizza Palace"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Slug (unique URL name)</label>
          <input
            className="w-full border rounded-lg px-4 py-2"
            placeholder="e.g. pizza-palace"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <p className="text-xs text-gray-400 mt-1">Only lowercase letters and hyphens</p>
        </div>

        <button
          onClick={createRestaurant}
          className="w-full bg-black text-white py-2 rounded-lg font-medium hover:bg-gray-800"
        >
          Create Restaurant
        </button>

        {message && (
          <p className="mt-4 text-sm text-green-600">{message}</p>
        )}
      </div>
    </div>
  )
}