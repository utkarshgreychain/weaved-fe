import { create } from 'zustand'

interface AuthState {
  user: {
    id: string
    email: string
    name: string
    avatarUrl: string
  } | null
  isLoading: boolean
  setUser: (
    user: {
      id: string
      email: string
      name: string
      avatarUrl: string
    } | null
  ) => void
  clearUser: () => void
  setLoading: (isLoading: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  setUser: (user) =>
    set({ user, isLoading: false }),
  clearUser: () =>
    set({ user: null, isLoading: false }),
  setLoading: (isLoading) =>
    set({ isLoading }),
}))
