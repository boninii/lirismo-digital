'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

import { loginRequest, registerRequest } from '../services/auth_service'

import { fetchAllUsers, updateProfile as updateProfileRequest, toggleUserActive as toggleUserActiveRequest } from '../services/user_service'

import { fetchAllAuthorRequests, fetchMyAuthorRequest, submitAuthorRequest as submitAuthorRequestService, updateAuthorRequestStatus } from '../services/author_request_service'

import { fetchBookSubmissions, submitBook as submitBookService, updateBookStatus } from '../services/book_service'

interface AuthContextType {

  is_authenticated: boolean

  is_loading: boolean

  user: any

  author_requests: any[]

  book_submissions: any[]

  all_users: any[]

  login: (email_input: string, password_input: string) => Promise<boolean>

  register: (name_input: string, email_input: string, password_input: string) => Promise<boolean>

  logout: () => void

  updateProfile: (profile_data: any) => Promise<void>

  submitAuthorRequest: (reason_text: string) => Promise<void>

  submitBook: (book_data: any) => Promise<void>

  updateAuthorRequest: (request_id: string, status_text: string) => Promise<void>

  updateBookSubmission: (submission_id: string, status_text: string) => Promise<void>

  toggleUserActive: (user_id: string) => Promise<void>

}

const auth_context = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {

  const [is_authenticated, setIsAuthenticated] = useState<boolean>(false)

  const [is_loading, setIsLoading] = useState<boolean>(true)

  const [user, setUser] = useState<any>(null)

  const [author_requests, setAuthorRequests] = useState<any[]>([])

  const [book_submissions, setBookSubmissions] = useState<any[]>([])

  const [all_users, setAllUsers] = useState<any[]>([])

  const fetchAdminData = async (logged_user: any) => {

    try {

      if (logged_user.role === 'ADMIN') {

        const users_data = await fetchAllUsers()

        setAllUsers(users_data)

        const requests_data = await fetchAllAuthorRequests()

        setAuthorRequests(requests_data)

        const submissions_data = await fetchBookSubmissions()

        setBookSubmissions(submissions_data)

      }
      else {

        if (logged_user.role === 'AUTHOR') {

          const submissions_data = await fetchBookSubmissions()

          setBookSubmissions(submissions_data)

        }
        else {

          const my_request = await fetchMyAuthorRequest()

          setAuthorRequests(my_request ? [my_request] : [])

        }

      }

    }
    catch (error_info) {

      console.error('Erro ao buscar dados do painel: ', error_info)

    }

  }

  useEffect(() => {

    const stored_token = localStorage.getItem('livraria_token')

    const stored_user = localStorage.getItem('livraria_user')

    if (stored_token && stored_user) {

      const parsed_user = JSON.parse(stored_user)

      setIsAuthenticated(true)

      setUser(parsed_user)

      fetchAdminData(parsed_user)

    }

    setIsLoading(false)

  }, [])

  const login = async (email_input: string, password_input: string) => {

    try {

      const response_data = await loginRequest(email_input, password_input)

      const token_string = response_data.token

      const user_data = response_data.user

      if (token_string) {

        localStorage.setItem('livraria_token', token_string)

        localStorage.setItem('livraria_user', JSON.stringify(user_data))

        setIsAuthenticated(true)

        setUser(user_data)

        fetchAdminData(user_data)

        return true

      }

      return false

    }
    catch (error_info) {

      console.error('Erro ao fazer login: ', error_info)

      return false

    }

  }

  const register = async (name_input: string, email_input: string, password_input: string) => {

    try {

      await registerRequest(name_input, email_input, password_input)

      return await login(email_input, password_input)

    }
    catch (error_info) {

      console.error('Erro ao registrar: ', error_info)

      return false

    }

  }

  const updateProfile = async (profile_data: any) => {

    try {

      const updated_user = await updateProfileRequest(profile_data)

      setUser(updated_user)

      localStorage.setItem('livraria_user', JSON.stringify(updated_user))

    }
    catch (error_info) {

      console.error('Erro ao atualizar perfil: ', error_info)

      throw error_info

    }

  }

  const submitAuthorRequest = async (reason_text: string) => {

    try {

      const created_request = await submitAuthorRequestService(reason_text)

      setAuthorRequests([...author_requests, created_request])

    }
    catch (error_info) {

      console.error('Erro ao solicitar autor: ', error_info)

      throw error_info

    }

  }

  const submitBook = async (book_data: any) => {

    try {

      const created_book = await submitBookService(book_data)

      setBookSubmissions([...book_submissions, created_book])

    }
    catch (error_info) {

      console.error('Erro ao enviar livro: ', error_info)

      throw error_info

    }

  }

  const updateAuthorRequest = async (request_id: string, status_text: string) => {

    try {

      await updateAuthorRequestStatus(request_id, status_text)

      setAuthorRequests(author_requests.map(req => req.id === request_id ? { ...req, status: status_text } : req))

    }
    catch (error_info) {

      console.error('Erro ao atualizar solicitação: ', error_info)

    }

  }

  const updateBookSubmission = async (submission_id: string, status_text: string) => {

    try {

      await updateBookStatus(submission_id, status_text)

      setBookSubmissions(book_submissions.map(sub => sub.id === submission_id ? { ...sub, status: status_text } : sub))

    }
    catch (error_info) {

      console.error('Erro ao atualizar livro: ', error_info)

    }

  }

  const toggleUserActive = async (user_id: string) => {

    const previous_users = [...all_users]

    setAllUsers(all_users.map(u => u.id === user_id ? { ...u, ativo: !u.ativo } : u))

    try {

      const response_data = await toggleUserActiveRequest(user_id)

      setAllUsers(all_users.map(u => u.id === user_id ? { ...u, ativo: response_data.ativo } : u))

    }
    catch (error_info) {

      console.error('Erro ao alternar status do usuário:', error_info)

      setAllUsers(previous_users)

    }

  }

  const logout = () => {

    localStorage.removeItem('livraria_token')

    localStorage.removeItem('livraria_user')

    setIsAuthenticated(false)

    setUser(null)

  }

  return (

    <auth_context.Provider value={{ is_authenticated, is_loading, user, author_requests, book_submissions, all_users, login, register, logout, updateProfile, submitAuthorRequest, submitBook, updateAuthorRequest, updateBookSubmission, toggleUserActive }}>

      {children}

    </auth_context.Provider>

  )

}

export const useAuth = () => {

  const context_data = useContext(auth_context)

  if (!context_data) {

    throw new Error('useAuth deve ser usado dentro de um AuthProvider')

  }

  return context_data

}
