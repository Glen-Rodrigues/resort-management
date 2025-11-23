'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Navbar from '@/components/Navbar'
import api from '@/lib/api'
import { Search, Filter, X } from 'lucide-react'

interface Activity {
  id: string
  name: string
  description: string
  difficulty: string
  duration: number
  basePrice: number
  images: string[]
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    difficulty: '',
    duration: '',
    search: ''
  })

  useEffect(() => {
    loadActivities()
  }, [filters])

  const loadActivities = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.difficulty) params.append('difficulty', filters.difficulty)
      if (filters.duration) params.append('duration', filters.duration)

      const response = await api.get(`/activities?${params.toString()}`)
      let filteredActivities = response.data.activities || []

      // Remove duplicates by id
      const uniqueActivities = Array.from(
        new Map(filteredActivities.map((activity: Activity) => [activity.id, activity])).values()
      )

      if (filters.search) {
        filteredActivities = uniqueActivities.filter((activity: Activity) =>
          activity.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          activity.description.toLowerCase().includes(filters.search.toLowerCase())
        )
      } else {
        filteredActivities = uniqueActivities
      }

      setActivities(filteredActivities)
    } catch (error) {
      console.error('Error loading activities:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY':
        return 'bg-neon-green/20 text-neon-green border border-neon-green/30'
      case 'MEDIUM':
        return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
      case 'HARD':
        return 'bg-red-500/20 text-red-400 border border-red-500/30'
      default:
        return 'bg-text-muted/20 text-text-muted border border-text-muted/30'
    }
  }

  const clearFilters = () => {
    setFilters({
      difficulty: '',
      duration: '',
      search: ''
    })
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl title-font mb-8 text-text-primary"
        >
          Activities
        </motion.h1>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-6 rounded-2xl premium-shadow mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-muted w-5 h-5" />
              <input
                type="text"
                placeholder="Search activities..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 glass border border-white/10 rounded-lg text-text-primary placeholder-text-muted body-font focus:outline-none focus:ring-2 focus:ring-neon-cyan"
              />
            </div>
            <select
              value={filters.difficulty}
              onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
              className="px-4 py-2 glass border border-white/10 rounded-lg text-text-primary body-font focus:outline-none focus:ring-2 focus:ring-neon-cyan"
            >
              <option value="">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
            <input
              type="number"
              placeholder="Max Duration (minutes)"
              value={filters.duration}
              onChange={(e) => setFilters({ ...filters, duration: e.target.value })}
              className="px-4 py-2 glass border border-white/10 rounded-lg text-text-primary placeholder-text-muted body-font focus:outline-none focus:ring-2 focus:ring-neon-cyan"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearFilters}
              className="flex items-center justify-center gap-2 px-4 py-2 btn-outline-neon rounded-lg body-font"
            >
              <X className="w-4 h-4" />
              Clear Filters
            </motion.button>
          </div>
        </motion.div>

        {/* Activities Grid */}
        {loading ? (
          <div className="text-center py-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="inline-block w-12 h-12 border-4 border-neon-cyan border-t-transparent rounded-full"
            />
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-12 text-text-muted body-font">
            No activities found matching your criteria.
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {activities.map((activity) => (
              <motion.div key={activity.id} variants={itemVariants}>
                <Link href={`/activities/${activity.id}`}>
                  <motion.div
                    whileHover={{ y: -8, scale: 1.02 }}
                    className="glass rounded-2xl overflow-hidden premium-shadow card-hover"
                  >
                    <div className="h-48 bg-gradient-to-r from-neon-cyan/20 to-neon-green/20 flex items-center justify-center overflow-hidden relative">
                      {activity.images && activity.images.length > 0 && Array.isArray(activity.images) && activity.images[0] ? (
                        <>
                          <img 
                            src={activity.images[0]} 
                            alt={activity.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                              const fallback = target.nextElementSibling as HTMLElement
                              if (fallback) fallback.style.display = 'flex'
                            }}
                          />
                          <div className="hidden absolute inset-0 items-center justify-center">
                            <span className="text-text-primary text-2xl title-font">{activity.name}</span>
                          </div>
                        </>
                      ) : (
                        <span className="text-text-primary text-2xl title-font">{activity.name}</span>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl header-font text-text-primary">{activity.name}</h3>
                        <span className={`px-2 py-1 rounded text-xs header-font ${getDifficultyColor(activity.difficulty)}`}>
                          {activity.difficulty}
                        </span>
                      </div>
                      <p className="text-text-muted text-sm mb-4 line-clamp-2 body-font">{activity.description}</p>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-2xl title-font text-neon-cyan">
                            ${activity.basePrice}
                          </p>
                          <p className="text-sm text-text-muted body-font">
                            Duration: {activity.duration} min
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}
