'use client'

import { useEffect, useState } from 'react'

import { fetchBookById } from '../services/book_service'

export function useBookDetail(book_id: string) {

  const [book_data, setBookData] = useState<any>(null)

  const [related_books, setRelatedBooks] = useState<any[]>([])

  const [is_loading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {

    const loadDetail = async () => {

      try {

        const response_data = await fetchBookById(book_id)

        setBookData(response_data.book)

        setRelatedBooks(response_data.related)

      }
      catch (error_info) {

        console.error('Erro ao buscar livro:', error_info)

      }
      finally {

        setIsLoading(false)

      }

    }

    loadDetail()

  }, [book_id])

  return { book_data, related_books, is_loading }

}
