'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { Clock, Users, Shield, Package, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { authService } from '@/lib/auth'
import { format } from 'date-fns'

interface Activity {
  id: string
  name: string
  description: string
  difficulty: string
  duration: number
  basePrice: number
  safetyInfo: string
  requiredGear: string[]
  images: string[]
  slots: ActivitySlot[]
}

interface ActivitySlot {
  id: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  bookedCount: number
  available: number
  isFull: boolean
  instructor: {
    id: string
    name: string
    photo: string
    experience: number
  }
}

export default function ActivityDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [activity, setActivity] = useState<Activity | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string>('')
  const [selectedInstructor, setSelectedInstructor] = useState<string>('')
  const [participants, setParticipants] = useState(1)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')

  useEffect(() => {
    if (params.id) {
      loadActivity()
    }
  }, [params.id, selectedDate])

  const loadActivity = async () => {
    try {
      const response = await api.get(`/activities/${params.id}`)
      setActivity(response.data.activity)
    } catch (error) {
      console.error('Error loading activity:', error)
      toast.error('Failed to load activity details')
    } finally {
      setLoading(false)
    }
  }

  const loadSlots = async () => {
    if (!selectedDate) return
    try {
      const queryParams = new URLSearchParams()
      queryParams.append('date', selectedDate)
      if (selectedInstructor) queryParams.append('instructorId', selectedInstructor)
      
      const response = await api.get(`/activities/${params.id}/slots?${queryParams.toString()}`)
      // Update slots in activity
      if (activity) {
        setActivity({ ...activity, slots: response.data.slots })
      }
    } catch (error) {
      console.error('Error loading slots:', error)
    }
  }

  useEffect(() => {
    loadSlots()
  }, [selectedDate, selectedInstructor])

  const handleBooking = async () => {
    if (!authService.isAuthenticated()) {
      toast.error('Please login to book')
      router.push('/login')
      return
    }

    if (!selectedSlot) {
      toast.error('Please select a time slot')
      return
    }

    try {
      setBooking(true)
      const response = await api.post('/bookings/activity', {
        slotId: selectedSlot,
        participants,
        addOns: []
      })
      toast.success('Activity booked successfully!')
      router.push('/my-trips')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'HARD':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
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

  if (!activity) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="text-center py-12">Activity not found</div>
      </div>
    )
  }

  const availableInstructors = Array.from(
    new Set(activity.slots.map(slot => slot.instructor.id))
  ).map(id => activity.slots.find(slot => slot.instructor.id === id)?.instructor).filter(Boolean)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Activity Images */}
          <div>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden mb-6">
              <div className="h-96 bg-gradient-to-r from-green-400 to-blue-600 flex items-center justify-center">
                {activity.images && activity.images.length > 0 ? (
                  <img src={activity.images[0]} alt={activity.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-4xl font-bold">{activity.name}</span>
                )}
              </div>
            </div>
          </div>

          {/* Activity Details */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">{activity.name}</h1>
              <span className={`px-3 py-1 rounded text-sm font-semibold ${getDifficultyColor(activity.difficulty)}`}>
                {activity.difficulty}
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">{activity.description}</p>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg mb-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary-600" />
                  <span className="text-gray-700 dark:text-gray-300">Duration: {activity.duration} minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                    ${activity.basePrice}
                    <span className="text-lg font-normal text-gray-600 dark:text-gray-400">/person</span>
                  </span>
                </div>
              </div>

              {activity.safetyInfo && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-primary-600" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">Safety Information</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{activity.safetyInfo}</p>
                </div>
              )}

              {activity.requiredGear && activity.requiredGear.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-5 h-5 text-primary-600" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">Required Gear</h3>
                  </div>
                  <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-300">
                    {activity.requiredGear.map((gear, index) => (
                      <li key={index}>{gear}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Booking Form */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Book This Activity</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                {selectedDate && availableInstructors.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Select Instructor (Optional)
                    </label>
                    <select
                      value={selectedInstructor}
                      onChange={(e) => setSelectedInstructor(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="">Any Instructor</option>
                      {availableInstructors.map((instructor) => (
                        <option key={instructor!.id} value={instructor!.id}>
                          {instructor!.name} ({instructor!.experience} years exp.)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {selectedDate && activity.slots && activity.slots.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Select Time Slot
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {activity.slots
                        .filter(slot => !slot.isFull)
                        .map((slot) => (
                          <button
                            key={slot.id}
                            onClick={() => setSelectedSlot(slot.id)}
                            className={`p-3 border-2 rounded-lg text-left ${
                              selectedSlot === slot.id
                                ? 'border-primary-600 bg-primary-50 dark:bg-primary-900'
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                          >
                            <div className="font-semibold text-gray-900 dark:text-white">
                              {slot.startTime} - {slot.endTime}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-300">
                              {slot.instructor.name} | {slot.available} spots left
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {selectedSlot && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Number of Participants
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={participants}
                      onChange={(e) => setParticipants(parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                )}

                <button
                  onClick={handleBooking}
                  disabled={booking || !selectedSlot}
                  className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? 'Booking...' : 'Book Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

