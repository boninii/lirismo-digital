'use client'

import { useEffect, useState } from 'react'

import { useAuth } from '../contexts/auth_context'

import { fetchOwnedBookIds } from '../services/user_service'

export function useOwnedBooks() {

  const { is_authenticated } = useAuth() as any

  const [owned_set, setOwnedSet] = useState<Set<string>>(new Set())

  const [is_loading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {

    if (!is_authenticated) {

      setOwnedSet(new Set())

      setIsLoading(false)

      return

    }

    const loadOwned = async () => {

      try {

        const response_data = await fetchOwnedBookIds()

        setOwnedSet(new Set(response_data.owned_ids))

      }
      catch (error_info) {

        console.error('Erro ao buscar livros comprados:', error_info)

      }
      finally {

        setIsLoading(false)

      }

    }

    loadOwned()

  }, [is_authenticated])

  return { owned_set, is_loading }

}
