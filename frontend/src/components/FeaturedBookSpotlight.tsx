'use client'

import React, { useEffect, useState } from 'react'

import Link from 'next/link'

import { Sparkles, ArrowRight } from 'lucide-react'

import { fetchFeaturedBook } from '../services/book_service'

const FeaturedBookSpotlight: React.FC = () => {

  const [featured_book, setFeaturedBook] = useState<any | null>(null)

  const [is_loading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {

    let is_mounted = true

    const loadFeatured = async () => {

      try {

        const result_data = await fetchFeaturedBook()

        if (is_mounted) {

          setFeaturedBook(result_data.book)

        }

      }
      catch (error_info) {

        console.error('Erro ao carregar livro do mês:', error_info)

      }
      finally {

        if (is_mounted) {

          setIsLoading(false)

        }

      }

    }

    loadFeatured()

    return () => { is_mounted = false }

  }, [])

  if (is_loading) {

    return (

      <div className="lirismo-container my-10">

        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-border bg-card/60 p-6 sm:p-8 md:grid-cols-[180px_1fr] lg:grid-cols-[220px_1fr]">

          <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-secondary/70" />

          <div className="flex flex-col gap-3">

            <span className="block h-3 w-24 animate-pulse rounded-md bg-secondary/60" />

            <span className="block h-8 w-3/4 animate-pulse rounded-md bg-secondary/70" />

            <span className="block h-3 w-1/3 animate-pulse rounded-md bg-secondary/50" />

            <span className="block h-3 w-full animate-pulse rounded-md bg-secondary/50" />

            <span className="block h-3 w-5/6 animate-pulse rounded-md bg-secondary/50" />

          </div>

        </div>

      </div>

    )

  }

  if (!featured_book) {

    return null

  }

  const formatted_price = Number(featured_book.preco || 0).toFixed(2).replace('.', ',')

  return (

    <div className="lirismo-container my-12">

      <div className="relative grid grid-cols-1 gap-8 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/[0.08] via-card/80 to-card/60 p-6 sm:p-10 md:grid-cols-[200px_1fr] md:items-center lg:grid-cols-[240px_1fr]">

        <div className="absolute right-6 top-6 flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-primary">

          <Sparkles className="h-3 w-3" /> livro do mês

        </div>

        <div className="aspect-[2/3] w-full overflow-hidden rounded-2xl bg-secondary/70 shadow-[0_30px_60px_-30px_oklch(0.30_0.030_60_/_0.45)]">

          {featured_book.capa ? (

            <img src={featured_book.capa} alt={featured_book.titulo} className="h-full w-full object-cover" />

          ) : (

            <div className="grid h-full w-full place-items-center font-display text-5xl text-foreground/70">

              {featured_book.titulo?.charAt(0)}

            </div>

          )}

        </div>

        <div className="flex flex-col gap-3">

          <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            {featured_book.categoria?.nome || 'Em destaque'}

          </p>

          <h2 className="font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.05] text-foreground">

            {featured_book.titulo}

          </h2>

          <p className="text-[13px] text-muted-foreground">

            por <span className="text-foreground/85">{featured_book.autor?.nome || 'Autor desconhecido'}</span>

          </p>

          <p className="max-w-[68ch] text-[14px] leading-[1.7] text-foreground/80 line-clamp-3">

            {featured_book.sinopse}

          </p>

          <div className="mt-2 flex items-center gap-3">

            <p className="font-display text-[22px] text-foreground">R$ {formatted_price}</p>

            <Link

              href={`/book/${featured_book.id}`}

              className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[13px] font-medium text-background transition-opacity hover:opacity-90"

            >

              Ver detalhes <ArrowRight className="h-3.5 w-3.5" />

            </Link>

          </div>

        </div>

      </div>

    </div>

  )

}

export default FeaturedBookSpotlight
