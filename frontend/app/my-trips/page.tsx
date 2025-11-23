'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { authService } from '@/lib/auth'
import { Calendar, Download, Users } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

interface RoomBooking {
  id: string
  checkIn: string
  checkOut: string
  totalPrice: number
  status: string
  room: {
    id: string
    name: string
    type: string
    images: string[]
  }
}

interface ActivityBooking {
  id: string
  participants: number
  totalPrice: number
  status: string
  slot: {
    id: string
    date: string
    startTime: string
    endTime: string
    activity: {
      id: string
      name: string
      images: string[]
    }
    instructor: {
      id: string
      name: string
      photo: string
    }
  }
}

export default function MyTripsPage() {
  const [roomBookings, setRoomBookings] = useState<RoomBooking[]>([])
  const [activityBookings, setActivityBookings] = useState<ActivityBooking[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push('/login')
      return
    }
    loadBookings()
  }, [])

  const loadBookings = async () => {
    try {
      const response = await api.get('/bookings/my-bookings')
      setRoomBookings(response.data.roomBookings)
      setActivityBookings(response.data.activityBookings)
    } catch (error) {
      console.error('Error loading bookings:', error)
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const downloadInvoice = async (bookingId: string, type: 'room' | 'activity') => {
    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('token='))
        ?.split('=')[1]
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/bookings/invoice/${bookingId}?type=${type}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      )
      
      if (!response.ok) {
        throw new Error('Failed to download invoice')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice-${bookingId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Invoice downloaded')
    } catch (error) {
      console.error('Invoice download error:', error)
      toast.error('Failed to download invoice')
    }
  }

  const upcomingRoomBookings = roomBookings.filter(
    booking => new Date(booking.checkIn) >= new Date() && booking.status !== 'cancelled'
  )
  const pastRoomBookings = roomBookings.filter(
    booking => new Date(booking.checkIn) < new Date() || booking.status === 'cancelled'
  )

  const upcomingActivityBookings = activityBookings.filter(
    booking => new Date(booking.slot.date) >= new Date() && booking.status !== 'cancelled'
  )
  const pastActivityBookings = activityBookings.filter(
    booking => new Date(booking.slot.date) < new Date() || booking.status === 'cancelled'
  )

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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">My Trips</h1>

        {/* Upcoming Room Bookings */}
        {upcomingRoomBookings.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">Upcoming Room Bookings</h2>
            <div className="space-y-4">
              {upcomingRoomBookings.map((booking) => (
                <div key={booking.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{booking.room.name}</h3>
                      <div className="flex items-center gap-2 mt-2 text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {format(new Date(booking.checkIn), 'MMM d, yyyy')} - {format(new Date(booking.checkOut), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-2">
                        ${booking.totalPrice.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadInvoice(booking.id, 'room')}
                      className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                      <Download className="w-4 h-4" />
                      Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Activity Bookings */}
        {upcomingActivityBookings.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">Upcoming Activity Bookings</h2>
            <div className="space-y-4">
              {upcomingActivityBookings.map((booking) => (
                <div key={booking.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{booking.slot.activity.name}</h3>
                      <div className="flex items-center gap-2 mt-2 text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {format(new Date(booking.slot.date), 'MMM d, yyyy')} at {booking.slot.startTime} - {booking.slot.endTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-gray-600 dark:text-gray-300">
                        <Users className="w-4 h-4" />
                        <span>Instructor: {booking.slot.instructor.name} | Participants: {booking.participants}</span>
                      </div>
                      <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-2">
                        ${booking.totalPrice.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadInvoice(booking.id, 'activity')}
                      className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                      <Download className="w-4 h-4" />
                      Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Past Bookings */}
        {(pastRoomBookings.length > 0 || pastActivityBookings.length > 0) && (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">Past Bookings</h2>
            <div className="space-y-4">
              {pastRoomBookings.map((booking) => (
                <div key={booking.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg opacity-75">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{booking.room.name}</h3>
                      <p className="text-gray-600 dark:text-gray-300 mt-2">
                        {format(new Date(booking.checkIn), 'MMM d, yyyy')} - {format(new Date(booking.checkOut), 'MMM d, yyyy')}
                      </p>
                      <p className="text-xl font-bold text-primary-600 dark:text-primary-400 mt-2">
                        ${booking.totalPrice.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadInvoice(booking.id, 'room')}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      <Download className="w-4 h-4" />
                      Invoice
                    </button>
                  </div>
                </div>
              ))}
              {pastActivityBookings.map((booking) => (
                <div key={booking.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg opacity-75">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{booking.slot.activity.name}</h3>
                      <p className="text-gray-600 dark:text-gray-300 mt-2">
                        {format(new Date(booking.slot.date), 'MMM d, yyyy')} at {booking.slot.startTime}
                      </p>
                      <p className="text-xl font-bold text-primary-600 dark:text-primary-400 mt-2">
                        ${booking.totalPrice.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadInvoice(booking.id, 'activity')}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      <Download className="w-4 h-4" />
                      Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {upcomingRoomBookings.length === 0 && upcomingActivityBookings.length === 0 && 
         pastRoomBookings.length === 0 && pastActivityBookings.length === 0 && (
          <div className="text-center py-12 text-gray-600 dark:text-gray-400">
            No bookings found. Start exploring our rooms and activities!
          </div>
        )}
      </div>
    </div>
  )
}

