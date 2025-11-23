'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { authService, User } from '@/lib/auth'
import { Menu, X, User as UserIcon } from 'lucide-react'

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
    }
    loadUser()
  }, [])

  const handleLogout = () => {
    authService.logout()
    setUser(null)
    router.push('/')
  }

  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link href="/" className="text-3xl font-bold title-font gradient-text">
              ResortHub
            </Link>
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex items-center space-x-6"
            >
              <Link 
                href="/rooms" 
                className="text-text-primary hover:text-neon-cyan transition-colors duration-300 header-font"
              >
                Rooms
              </Link>
              <Link 
                href="/activities" 
                className="text-text-primary hover:text-neon-cyan transition-colors duration-300 header-font"
              >
                Activities
              </Link>
              <Link 
                href="/instructors" 
                className="text-text-primary hover:text-neon-cyan transition-colors duration-300 header-font"
              >
                Instructors
              </Link>
            </motion.div>
            
            {user ? (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex items-center space-x-4"
              >
                {user.role === 'ADMIN' && (
                  <Link 
                    href="/admin" 
                    className="text-text-primary hover:text-neon-cyan transition-colors duration-300 header-font"
                  >
                    Admin
                  </Link>
                )}
                {user.role === 'INSTRUCTOR' && (
                  <Link 
                    href="/instructor/dashboard" 
                    className="text-text-primary hover:text-neon-cyan transition-colors duration-300 header-font"
                  >
                    Dashboard
                  </Link>
                )}
                {user.role === 'GUEST' && (
                  <Link 
                    href="/my-trips" 
                    className="text-text-primary hover:text-neon-cyan transition-colors duration-300 header-font"
                  >
                    My Trips
                  </Link>
                )}
                <div className="flex items-center space-x-2 text-text-muted">
                  <UserIcon className="w-5 h-5" />
                  <span className="body-font">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 btn-outline-neon rounded-lg body-font"
                >
                  Logout
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex items-center space-x-4"
              >
                <Link 
                  href="/login" 
                  className="text-text-primary hover:text-neon-cyan transition-colors duration-300 header-font"
                >
                  Login
                </Link>
                <Link 
                  href="/register" 
                  className="px-4 py-2 btn-outline-neon rounded-lg body-font"
                >
                  Sign Up
                </Link>
                <Link 
                  href="/instructor-login" 
                  className="px-4 py-2 btn-gradient text-text-primary rounded-lg body-font font-semibold"
                >
                  Instructor Login
                </Link>
              </motion.div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-text-primary hover:text-neon-cyan transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden border-t border-white/10 glass"
          >
            <div className="px-4 pt-4 pb-6 space-y-3">
              <Link 
                href="/rooms" 
                className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                onClick={() => setMobileMenuOpen(false)}
              >
                Rooms
              </Link>
              <Link 
                href="/activities" 
                className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                onClick={() => setMobileMenuOpen(false)}
              >
                Activities
              </Link>
              <Link 
                href="/instructors" 
                className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                onClick={() => setMobileMenuOpen(false)}
              >
                Instructors
              </Link>
              {user ? (
                <>
                  {user.role === 'ADMIN' && (
                    <Link 
                      href="/admin" 
                      className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin
                    </Link>
                  )}
                  {user.role === 'INSTRUCTOR' && (
                    <Link 
                      href="/instructor/dashboard" 
                      className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  )}
                  {user.role === 'GUEST' && (
                    <Link 
                      href="/my-trips" 
                      className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      My Trips
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}
                    className="block w-full text-left px-3 py-2 text-red-400 hover:text-red-300 transition-colors body-font"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    href="/login" 
                    className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    href="/register" 
                    className="block px-3 py-2 text-text-primary hover:text-neon-cyan transition-colors header-font"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                  <Link 
                    href="/instructor-login" 
                    className="block px-3 py-2 btn-gradient text-text-primary rounded-lg text-center body-font font-semibold"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Instructor Login
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
