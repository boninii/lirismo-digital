'use client'

import React from 'react'

import BookCard from './BookCard'

import { getStaggerDelay } from '../lib/motion'

interface BookShowcaseProps {

  books_list: any[]

  is_loading: boolean

  empty_label?: string

}

const BookShowcase: React.FC<BookShowcaseProps> = ({ books_list, is_loading, empty_label }) => {

  if (is_loading) {

    return (

      <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">

        {Array.from({ length: 8 }).map((_, index_value) => (

          <div key={index_value} className="flex flex-col gap-4">

            <div className="aspect-[3/4] animate-pulse rounded-2xl bg-secondary/70" />

            <div className="h-3 w-2/3 animate-pulse rounded-full bg-secondary/70" />

            <div className="h-3 w-1/3 animate-pulse rounded-full bg-secondary/60" />

          </div>

        ))}

      </div>

    )

  }

  if (books_list.length === 0) {

    return (

      <div className="rounded-3xl border border-dashed border-border bg-card/60 px-8 py-16 text-center">

        <p className="font-display text-[24px] text-foreground">Sem títulos por aqui ainda</p>

        <p className="mt-2 text-[14px] text-muted-foreground">

          {empty_label || 'Tente uma busca diferente ou volte em breve.'}

        </p>

      </div>

    )

  }

  return (

    <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">

      {books_list.map((book_item, index_value) => (

        <div

          key={book_item.id}

          className="animate-fade-rise"

          style={{ animationDelay: getStaggerDelay(index_value % 8, 60) }}

        >

          <BookCard book_info={book_item} />

        </div>

      ))}

    </div>

  )

}

export default BookShowcase
