'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { ArrowRight, Calendar, Users, MapPin } from 'lucide-react'

interface Room {
  id: string
  name: string
  description: string
  basePrice: number
  images: string[]
  type: string
}

interface Activity {
  id: string
  name: string
  description: string
  basePrice: number
  images: string[]
  difficulty: string
}

export default function Home() {
  const [featuredRooms, setFeaturedRooms] = useState<Room[]>([])
  const [popularActivities, setPopularActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [roomsRes, activitiesRes] = await Promise.all([
        api.get('/rooms?limit=3'),
        api.get('/activities?limit=3')
      ])
      
      setFeaturedRooms(roomsRes.data.rooms?.slice(0, 3) || [])
      setPopularActivities(activitiesRes.data.activities?.slice(0, 3) || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1920)',
          }}
        ></div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            Welcome to Paradise
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-100">
            Experience luxury, adventure, and unforgettable memories
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/rooms"
              className="px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center justify-center gap-2"
            >
              Book a Room
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/activities"
              className="px-8 py-4 bg-primary-500 text-white rounded-lg font-semibold hover:bg-primary-400 transition flex items-center justify-center gap-2"
            >
              Explore Activities
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Why Choose Us?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-lg">
              <Calendar className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Easy Booking
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Book rooms and activities with just a few clicks. Real-time availability and instant confirmation.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-lg">
              <Users className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Expert Instructors
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Learn from certified professionals with years of experience in their respective fields.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-lg">
              <MapPin className="w-12 h-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Prime Location
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Located in the heart of nature with stunning views and easy access to adventure activities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Rooms Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Featured Rooms
          </h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : featuredRooms.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-8">
              {featuredRooms.map((room) => (
                <Link key={room.id} href={`/rooms/${room.id}`}>
                  <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition cursor-pointer">
                    <div className="h-48 bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center overflow-hidden">
                      {room.images && room.images.length > 0 && Array.isArray(room.images) ? (
                        <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white text-2xl font-bold">{room.name}</span>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                        {room.name}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
                        {room.description}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="text-primary-600 dark:text-primary-400 font-semibold">
                          ${room.basePrice}/night
                        </span>
                        <span className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                          View Details →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-600 dark:text-gray-400">
              No rooms available at the moment.
            </div>
          )}
        </div>
      </section>

      {/* Featured Activities Section */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Popular Activities
          </h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : popularActivities.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-8">
              {popularActivities.map((activity) => (
                <Link key={activity.id} href={`/activities/${activity.id}`}>
                  <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition cursor-pointer">
                    <div className="h-48 bg-gradient-to-r from-green-400 to-blue-600 flex items-center justify-center overflow-hidden">
                      {activity.images && activity.images.length > 0 && Array.isArray(activity.images) ? (
                        <img src={activity.images[0]} alt={activity.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white text-2xl font-bold">{activity.name}</span>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                        {activity.name}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
                        {activity.description}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="text-primary-600 dark:text-primary-400 font-semibold">
                          ${activity.basePrice}
                        </span>
                        <span className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                          Book Now →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-600 dark:text-gray-400">
              No activities available at the moment.
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-4">ResortHub</h3>
          <p className="text-gray-400 mb-6">
            Your gateway to unforgettable experiences
          </p>
          <div className="flex justify-center space-x-6">
            <Link href="/rooms" className="text-gray-400 hover:text-white">
              Rooms
            </Link>
            <Link href="/activities" className="text-gray-400 hover:text-white">
              Activities
            </Link>
            <Link href="/instructors" className="text-gray-400 hover:text-white">
              Instructors
            </Link>
          </div>
          <p className="text-gray-500 mt-8">
            © 2024 ResortHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

