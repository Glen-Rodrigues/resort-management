'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { Search, Filter, Calendar, X } from 'lucide-react'

interface Room {
  id: string
  name: string
  description: string
  capacity: number
  type: string
  basePrice: number
  images: string[]
  amenities: string[]
  hasAC: boolean
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    capacity: '',
    hasAC: '',
    type: '',
    search: ''
  })

  useEffect(() => {
    loadRooms()
  }, [filters])

  const loadRooms = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.minPrice) params.append('minPrice', filters.minPrice)
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice)
      if (filters.capacity) params.append('capacity', filters.capacity)
      if (filters.hasAC) params.append('hasAC', filters.hasAC)
      if (filters.type) params.append('type', filters.type)

      const response = await api.get(`/rooms?${params.toString()}`)
      let filteredRooms = response.data.rooms || []

      // Remove duplicates by id
      const uniqueRooms = Array.from(
        new Map(filteredRooms.map((room: Room) => [room.id, room])).values()
      )

      if (filters.search) {
        filteredRooms = uniqueRooms.filter((room: Room) =>
          room.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          room.description.toLowerCase().includes(filters.search.toLowerCase())
        )
      } else {
        filteredRooms = uniqueRooms
      }

      setRooms(filteredRooms)
    } catch (error) {
      console.error('Error loading rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">Available Rooms</h1>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search rooms..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <input
              type="number"
              placeholder="Min Price"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <input
              type="number"
              placeholder="Max Price"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <input
              type="number"
              placeholder="Min Capacity"
              value={filters.capacity}
              onChange={(e) => setFilters({ ...filters, capacity: e.target.value })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <select
              value={filters.hasAC}
              onChange={(e) => setFilters({ ...filters, hasAC: e.target.value })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All AC Types</option>
              <option value="true">AC</option>
              <option value="false">Non-AC</option>
            </select>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Types</option>
              <option value="STANDARD">Standard</option>
              <option value="DELUXE">Deluxe</option>
              <option value="SUITE">Suite</option>
              <option value="VILLA">Villa</option>
            </select>
          </div>
          <div className="mt-4">
            <button
              onClick={() => setFilters({
                minPrice: '',
                maxPrice: '',
                capacity: '',
                hasAC: '',
                type: '',
                search: ''
              })}
              className="flex items-center gap-2 px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition"
            >
              <Filter className="w-4 h-4" />
              Clear Filters
            </button>
          </div>
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-12 text-gray-600 dark:text-gray-400">
            No rooms found matching your criteria.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <Link key={room.id} href={`/rooms/${room.id}`}>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition cursor-pointer">
                  <div className="h-48 bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                    {room.images && room.images.length > 0 ? (
                      <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white text-2xl font-bold">{room.name}</span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{room.name}</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{room.description}</p>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                          ${room.basePrice}
                          <span className="text-sm font-normal text-gray-600 dark:text-gray-400">/night</span>
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Capacity: {room.capacity} | {room.hasAC ? 'AC' : 'Non-AC'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

