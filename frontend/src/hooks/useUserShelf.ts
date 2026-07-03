'use client'

import { useCallback, useEffect, useState } from 'react'

import { fetchUserShelf } from '../services/user_service'

export function useUserShelf() {

  const [shelf_items, setShelfItems] = useState<any[]>([])

  const [is_loading, setIsLoading] = useState<boolean>(true)

  const loadShelf = useCallback(async () => {

    try {

      const response_data = await fetchUserShelf()

      setShelfItems(response_data)

    }
    catch (error_info) {

      console.error('Erro ao buscar estante:', error_info)

    }
    finally {

      setIsLoading(false)

    }

  }, [])

  useEffect(() => {

    loadShelf()

  }, [loadShelf])

  return { shelf_items, is_loading, setShelfItems, refetch: loadShelf }

}
