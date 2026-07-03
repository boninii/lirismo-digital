'use client'

import React, { useMemo, useState } from 'react'

import HomeHero from '../components/HomeHero'

import BookShowcase from '../components/BookShowcase'

import FeaturedBookSpotlight from '../components/FeaturedBookSpotlight'

import { useBookCatalog } from '../hooks/useBookCatalog'

import { useOwnedBooks } from '../hooks/useOwnedBooks'

export default function Home() {

  const [search_query, setSearchQuery] = useState<string>('')

  const { books_catalog, is_loading } = useBookCatalog()

  const { owned_set } = useOwnedBooks()

  const filtered_books = useMemo(() => {

    const visible_catalog = books_catalog.filter((book_item: any) => !owned_set.has(book_item.id))

    const normalized_query = search_query.trim().toLowerCase()

    if (normalized_query === '') {

      return visible_catalog

    }

    return visible_catalog.filter((book_item: any) => {

      return book_item.titulo?.toLowerCase().includes(normalized_query)

    })

  }, [books_catalog, owned_set, search_query])

  const total_categories = useMemo(() => {

    const seen_set = new Set<string>()

    books_catalog.forEach((book_item: any) => {

      if (book_item.categoria?.nome) {

        seen_set.add(book_item.categoria.nome)

      }

    })

    return seen_set.size

  }, [books_catalog])

  return (

    <div className="min-h-screen py-20">

      <div className="section-stack flex flex-col">

        <HomeHero

          search_query={search_query}

          onSearchChange={setSearchQuery}

          total_books={books_catalog.length}

          total_categories={total_categories || undefined}

        />

        <FeaturedBookSpotlight />

        <section id='vitrine'>

          <div className="lirismo-container">

            <header className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

              <div>

                <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

                  Vitrine

                </p>

                <h2 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.05] text-foreground">

                  Selecionados <span className="font-display-italic text-primary">desta semana</span>

                </h2>

              </div>

              <p className="max-w-sm text-[13px] leading-[1.65] text-muted-foreground">

                Histórias que pedem uma cadeira confortável e algumas horas tranquilas.

                Toque em qualquer capa para conhecer a obra.

              </p>

            </header>

            <BookShowcase

              books_list={filtered_books}

              is_loading={is_loading}

              empty_label={search_query ? 'Nenhum título corresponde à sua busca.' : undefined}

            />

          </div>

        </section>

        <section className="border-t border-border/60 pt-16">

          <div className="lirismo-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">

            <div>

              <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

                Para autores

              </p>

              <h3 className="mt-3 max-w-[24ch] font-display text-[clamp(1.4rem,3vw,2rem)] leading-[1.1] text-foreground">

                Tem um livro pronto? <span className="font-display-italic text-primary">Mande para nós.</span>

              </h3>

            </div>

            <a

              href='/profile?tab=author'

              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90"

            >

              Solicitar conta de autor

            </a>

          </div>

        </section>

      </div>

    </div>

  )

}
