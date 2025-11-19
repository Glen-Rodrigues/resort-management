'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { Calendar, Users, Wind, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { authService } from '@/lib/auth'
import { format } from 'date-fns'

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

interface CalendarDay {
  date: string
  available: boolean
}

export default function RoomDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [room, setRoom] = useState<Room | null>(null)
  const [calendar, setCalendar] = useState<CalendarDay[]>([])
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadRoom()
      loadCalendar()
    }
  }, [params.id])

  const loadRoom = async () => {
    try {
      const response = await api.get(`/rooms/${params.id}`)
      setRoom(response.data.room)
    } catch (error) {
      console.error('Error loading room:', error)
      toast.error('Failed to load room details')
    } finally {
      setLoading(false)
    }
  }

  const loadCalendar = async () => {
    try {
      const now = new Date()
      const response = await api.get(`/rooms/${params.id}/calendar?month=${now.getMonth()}&year=${now.getFullYear()}`)
      setCalendar(response.data.calendar)
    } catch (error) {
      console.error('Error loading calendar:', error)
    }
  }

  const handleBooking = async () => {
    if (!authService.isAuthenticated()) {
      toast.error('Please login to book')
      router.push('/login')
      return
    }

    if (!checkIn || !checkOut) {
      toast.error('Please select check-in and check-out dates')
      return
    }

    try {
      setBooking(true)
      const response = await api.post('/bookings/room', {
        roomId: room?.id,
        checkIn,
        checkOut,
        addOns: []
      })
      toast.success('Room booked successfully!')
      router.push('/my-trips')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="text-center py-12">Room not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Room Images */}
          <div>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden mb-6">
              <div className="h-96 bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                {room.images && room.images.length > 0 ? (
                  <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-4xl font-bold">{room.name}</span>
                )}
              </div>
            </div>
          </div>

          {/* Room Details */}
          <div>
            <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">{room.name}</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">{room.description}</p>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg mb-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary-600" />
                  <span className="text-gray-700 dark:text-gray-300">Capacity: {room.capacity} guests</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wind className="w-5 h-5 text-primary-600" />
                  <span className="text-gray-700 dark:text-gray-300">{room.hasAC ? 'Air Conditioned' : 'Non-AC'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                    ${room.basePrice}
                    <span className="text-lg font-normal text-gray-600 dark:text-gray-400">/night</span>
                  </span>
                </div>
              </div>

              {room.amenities && room.amenities.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Amenities</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {room.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Booking Form */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Book This Room</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    min={checkIn || new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <button
                  onClick={handleBooking}
                  disabled={booking || !checkIn || !checkOut}
                  className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? 'Booking...' : 'Book Now'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Availability Calendar */}
        <div className="mt-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Availability Calendar</h3>
          <div className="grid grid-cols-7 gap-2">
            {calendar.map((day) => (
              <div
                key={day.date}
                className={`p-2 text-center rounded ${
                  day.available
                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                    : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                }`}
              >
                <div className="text-xs">{format(new Date(day.date), 'd')}</div>
                <div className="text-xs mt-1">{day.available ? '✓' : '✗'}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

