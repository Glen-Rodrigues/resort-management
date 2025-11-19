import api from './api'
import Cookies from 'js-cookie'

export interface User {
  id: string
  name: string
  email: string
  role: 'GUEST' | 'ADMIN' | 'INSTRUCTOR'
  phone?: string
}

export interface AuthResponse {
  user: User
  token: string
  message: string
}

export const authService = {
  async register(data: {
    name: string
    email: string
    password: string
    phone?: string
  }): Promise<AuthResponse> {
    const response = await api.post('/auth/register', data)
    if (response.data.token) {
      Cookies.set('token', response.data.token, { expires: 7 })
    }
    return response.data
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post('/auth/login', { email, password })
    if (response.data.token) {
      Cookies.set('token', response.data.token, { expires: 7 })
    }
    return response.data
  },

  logout() {
    Cookies.remove('token')
    if (typeof window !== 'undefined') {
      window.location.href = '/'
    }
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await api.get('/auth/me')
      return response.data.user
    } catch {
      return null
    }
  },

  isAuthenticated(): boolean {
    return !!Cookies.get('token')
  },
}

