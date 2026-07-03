'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

interface ThemeContextType {
  is_dark: boolean
  toggleTheme: () => void
}

const theme_context = createContext<ThemeContextType | null>(null)

export const useTheme = () => {

  const context_data = useContext(theme_context)

  if (!context_data) throw new Error('useTheme must be used within ThemeProvider')

  return context_data

}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const [is_dark, setIsDark] = useState(() => {

    if (typeof window !== 'undefined') {

      return localStorage.getItem('theme') === 'dark'

    }

    return false

  })

  useEffect(() => {

    document.documentElement.classList.toggle('dark', is_dark)

    localStorage.setItem('theme', is_dark ? 'dark' : 'light')

  }, [is_dark])

  const toggleTheme = () => setIsDark((prev) => !prev)

  return (

    <theme_context.Provider value={{ is_dark, toggleTheme }}>

      {children}

    </theme_context.Provider>

  )

}