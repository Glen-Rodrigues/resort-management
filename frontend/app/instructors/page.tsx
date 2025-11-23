'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { Award, Languages, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'

interface Instructor {
  id: string
  name: string
  photo: string
  experience: number
  languages: string[]
  certifications: string[]
  bio: string
}

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadInstructors()
  }, [])

  const loadInstructors = async () => {
    try {
      const response = await api.get('/instructors')
      let instructorsData = response.data.instructors || response.data || []
      
      // Remove duplicates by id
      instructorsData = Array.from(
        new Map(instructorsData.map((instructor: Instructor) => [instructor.id, instructor])).values()
      )
      
      setInstructors(instructorsData)
    } catch (error) {
      console.error('Error loading instructors:', error)
      toast.error('Failed to load instructors')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">Our Instructors</h1>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : instructors.length === 0 ? (
          <div className="text-center py-12 text-gray-600 dark:text-gray-400">
            No instructors available.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructors.map((instructor) => (
              <Link key={instructor.id} href={`/instructors/${instructor.id}`}>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition cursor-pointer">
                  <div className="h-64 bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                    {instructor.photo ? (
                      <img src={instructor.photo} alt={instructor.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white text-2xl font-bold">{instructor.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{instructor.name}</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">{instructor.bio}</p>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4" />
                        <span>{instructor.experience} years of experience</span>
                      </div>
                      {instructor.languages && instructor.languages.length > 0 && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <Languages className="w-4 h-4" />
                          <span>{instructor.languages.join(', ')}</span>
                        </div>
                      )}
                      {instructor.certifications && instructor.certifications.length > 0 && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <Award className="w-4 h-4" />
                          <span>{instructor.certifications.length} certifications</span>
                        </div>
                      )}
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

