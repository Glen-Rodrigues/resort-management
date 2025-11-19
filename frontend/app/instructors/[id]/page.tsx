'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { Award, Languages, Calendar, Clock } from 'lucide-react'
import { format } from 'date-fns'

interface Instructor {
  id: string
  name: string
  photo: string
  experience: number
  languages: string[]
  certifications: string[]
  bio: string
  slots: Array<{
    id: string
    date: string
    startTime: string
    endTime: string
    activity: {
      id: string
      name: string
      difficulty: string
      duration: number
    }
  }>
}

export default function InstructorDetailPage() {
  const params = useParams()
  const [instructor, setInstructor] = useState<Instructor | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      loadInstructor()
    }
  }, [params.id])

  const loadInstructor = async () => {
    try {
      const response = await api.get(`/instructors/${params.id}`)
      setInstructor(response.data.instructor)
    } catch (error) {
      console.error('Error loading instructor:', error)
    } finally {
      setLoading(false)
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

  if (!instructor) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="text-center py-12">Instructor not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Instructor Photo */}
          <div>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
              <div className="h-96 bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                {instructor.photo ? (
                  <img src={instructor.photo} alt={instructor.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-6xl font-bold">{instructor.name.charAt(0)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Instructor Details */}
          <div>
            <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">{instructor.name}</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">{instructor.bio}</p>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg mb-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {instructor.experience} years of experience
                  </span>
                </div>

                {instructor.languages && instructor.languages.length > 0 && (
                  <div className="flex items-start gap-2">
                    <Languages className="w-5 h-5 text-primary-600 mt-1" />
                    <div>
                      <p className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Languages:</p>
                      <p className="text-gray-600 dark:text-gray-400">{instructor.languages.join(', ')}</p>
                    </div>
                  </div>
                )}

                {instructor.certifications && instructor.certifications.length > 0 && (
                  <div className="flex items-start gap-2">
                    <Award className="w-5 h-5 text-primary-600 mt-1" />
                    <div>
                      <p className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Certifications:</p>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-400">
                        {instructor.certifications.map((cert, index) => (
                          <li key={index}>{cert}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Available Slots */}
        {instructor.slots && instructor.slots.length > 0 && (
          <div className="mt-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">Available Schedule</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {instructor.slots.map((slot) => (
                <a
                  key={slot.id}
                  href={`/activities/${slot.activity.id}`}
                  className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-600 dark:hover:border-primary-400 transition"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{slot.activity.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-1">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(slot.date), 'MMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <Clock className="w-4 h-4" />
                    <span>{slot.startTime} - {slot.endTime}</span>
                  </div>
                  <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${
                    slot.activity.difficulty === 'EASY' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    slot.activity.difficulty === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {slot.activity.difficulty}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

