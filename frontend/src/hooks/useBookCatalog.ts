'use client'

import { useEffect, useState } from 'react'

import { fetchAllBooks } from '../services/book_service'

export function useBookCatalog() {

  const [books_catalog, setBooksCatalog] = useState<any[]>([])

  const [is_loading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {

    const loadBooks = async () => {

      try {

        const response_data = await fetchAllBooks()

        setBooksCatalog(response_data)

      }
      catch (error_info) {

        console.error('Erro ao buscar o catálogo:', error_info)

      }
      finally {

        setIsLoading(false)

      }

    }

    loadBooks()

  }, [])

  return { books_catalog, is_loading }

}
