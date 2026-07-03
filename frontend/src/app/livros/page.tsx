'use client'

import React, { Suspense, useEffect, useMemo, useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import { Search, Filter, X, BookOpen, ChevronDown } from 'lucide-react'

import BookCard from '../../components/BookCard'

import { fetchAllBooks } from '../../services/book_service'

import { fetchAllCategories } from '../../services/category_service'

type SortMode = 'recent' | 'price_asc' | 'price_desc' | 'title'

const SORT_LABEL: Record<SortMode, string> = {

  recent: 'Mais recentes',

  price_asc: 'Menor preço',

  price_desc: 'Maior preço',

  title: 'Ordem alfabética'

}

const LivrosInner: React.FC = () => {

  const router = useRouter()

  const search_params = useSearchParams()

  const initial_query = search_params?.get('q') || ''

  const [books_list, setBooksList] = useState<any[]>([])

  const [categories_list, setCategoriesList] = useState<any[]>([])

  const [is_loading, setIsLoading] = useState<boolean>(true)

  const [search_text, setSearchText] = useState<string>(initial_query)

  const [selected_category, setSelectedCategory] = useState<string>('all')

  const [sort_mode, setSortMode] = useState<SortMode>('recent')

  const [price_min, setPriceMin] = useState<string>('')

  const [price_max, setPriceMax] = useState<string>('')

  useEffect(() => {

    let is_mounted = true

    const loadAll = async () => {

      try {

        const [books_response, categories_response] = await Promise.all([

          fetchAllBooks(),

          fetchAllCategories()

        ])

        if (is_mounted) {

          setBooksList(books_response || [])

          setCategoriesList(categories_response || [])

        }

      }
      catch (error_info) {

        console.error('Erro ao carregar catálogo:', error_info)

      }
      finally {

        if (is_mounted) {

          setIsLoading(false)

        }

      }

    }

    loadAll()

    return () => { is_mounted = false }

  }, [])

  useEffect(() => {

    setSearchText(initial_query)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial_query])

  const filtered_list = useMemo(() => {

    const min_price = parseFloat(price_min.replace(',', '.'))

    const max_price = parseFloat(price_max.replace(',', '.'))

    const search_lower = search_text.trim().toLowerCase()

    let working_list = books_list.slice()

    if (search_lower.length > 0) {

      working_list = working_list.filter((entry: any) => {

        const title_match = entry.titulo?.toLowerCase().includes(search_lower)

        const author_match = entry.autor?.nome?.toLowerCase().includes(search_lower)

        const synopsis_match = entry.sinopse?.toLowerCase().includes(search_lower)

        return title_match || author_match || synopsis_match

      })

    }

    if (selected_category !== 'all') {

      working_list = working_list.filter((entry: any) => entry.categoria_id === selected_category)

    }

    if (Number.isFinite(min_price)) {

      working_list = working_list.filter((entry: any) => Number(entry.preco) >= min_price)

    }

    if (Number.isFinite(max_price)) {

      working_list = working_list.filter((entry: any) => Number(entry.preco) <= max_price)

    }

    if (sort_mode === 'price_asc') {

      working_list.sort((a, b) => Number(a.preco) - Number(b.preco))

    }
    else if (sort_mode === 'price_desc') {

      working_list.sort((a, b) => Number(b.preco) - Number(a.preco))

    }
    else if (sort_mode === 'title') {

      working_list.sort((a, b) => (a.titulo || '').localeCompare(b.titulo || '', 'pt-BR'))

    }
    else {

      working_list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())

    }

    return working_list

  }, [books_list, search_text, selected_category, sort_mode, price_min, price_max])

  const has_active_filters = search_text.length > 0 || selected_category !== 'all' || price_min.length > 0 || price_max.length > 0

  const clearFilters = () => {

    setSearchText('')

    setSelectedCategory('all')

    setSortMode('recent')

    setPriceMin('')

    setPriceMax('')

    router.replace('/livros')

  }

  return (

    <div className="min-h-screen py-20">

      <div className="lirismo-container">

        <header className="animate-fade-rise mb-10 flex flex-col gap-3">

          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            <BookOpen className="h-3.5 w-3.5" /> Catálogo

          </p>

          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-foreground">

            Todos os <span className="font-display-italic text-primary">livros</span>

          </h1>

          <p className="max-w-[64ch] text-[14px] leading-[1.65] text-muted-foreground">

            Filtre por categoria, ordene pela melhor curadoria do seu jeito.

          </p>

        </header>

        <section className="mb-10 flex flex-col gap-4 rounded-3xl border border-border bg-card/60 p-5">

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">

            <label className="relative flex flex-1 items-center">

              <Search className="absolute left-4 h-4 w-4 text-muted-foreground" />

              <input

                type='text'

                value={search_text}

                onChange={(event_data) => setSearchText(event_data.target.value)}

                placeholder='Buscar por título, autor ou sinopse...'

                className="w-full rounded-full border border-border/60 bg-background/40 px-11 py-2.5 text-[14px] text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-primary/40"

              />

            </label>

            <div className="flex flex-wrap items-center gap-2">

              <div className="relative">

                <select

                  value={selected_category}

                  onChange={(event_data) => setSelectedCategory(event_data.target.value)}

                  className="appearance-none rounded-full border border-border/60 bg-background/40 pl-4 pr-9 py-2.5 text-[13px] text-foreground outline-none focus:border-primary/40"

                >

                  <option value='all'>Todas categorias</option>

                  {categories_list.map((entry: any) => (

                    <option key={entry.id} value={entry.id}>{entry.nome}</option>

                  ))}

                </select>

                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" strokeWidth={1.8} />

              </div>

              <div className="relative">

                <select

                  value={sort_mode}

                  onChange={(event_data) => setSortMode(event_data.target.value as SortMode)}

                  className="appearance-none rounded-full border border-border/60 bg-background/40 pl-4 pr-9 py-2.5 text-[13px] text-foreground outline-none focus:border-primary/40"

                >

                  {(['recent', 'title', 'price_asc', 'price_desc'] as SortMode[]).map((entry) => (

                    <option key={entry} value={entry}>{SORT_LABEL[entry]}</option>

                  ))}

                </select>

                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" strokeWidth={1.8} />

              </div>

            </div>

          </div>

          <div className="flex flex-wrap items-center gap-3">

            <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">

              <Filter className="h-3 w-3" /> Faixa de preço

            </span>

            <input

              type='text'

              inputMode='decimal'

              value={price_min}

              onChange={(event_data) => setPriceMin(event_data.target.value.replace(/[^0-9.,]/g, ''))}

              placeholder='Mín'

              className="w-24 rounded-full border border-border/60 bg-background/40 px-3 py-1.5 text-[13px] text-foreground outline-none focus:border-primary/40"

            />

            <span className="text-[12px] text-muted-foreground">—</span>

            <input

              type='text'

              inputMode='decimal'

              value={price_max}

              onChange={(event_data) => setPriceMax(event_data.target.value.replace(/[^0-9.,]/g, ''))}

              placeholder='Máx'

              className="w-24 rounded-full border border-border/60 bg-background/40 px-3 py-1.5 text-[13px] text-foreground outline-none focus:border-primary/40"

            />

            {has_active_filters ? (

              <button

                type='button'

                onClick={clearFilters}

                className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-secondary/60 px-3 py-1.5 text-[12px] text-foreground/80 transition-colors hover:bg-secondary"

              >

                <X className="h-3 w-3" /> Limpar filtros

              </button>

            ) : null}

          </div>

        </section>

        {is_loading ? (

          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">

            {[1, 2, 3, 4, 5, 6].map((skeleton_idx) => (

              <div key={skeleton_idx} className="flex flex-col gap-3">

                <div className="aspect-[3/4] w-full animate-pulse rounded-2xl bg-secondary/70" />

                <span className="block h-4 w-2/3 animate-pulse rounded-md bg-secondary/60" />

                <span className="block h-3 w-1/3 animate-pulse rounded-md bg-secondary/50" />

              </div>

            ))}

          </div>

        ) : filtered_list.length === 0 ? (

          <div className="rounded-3xl border border-dashed border-border bg-card/60 px-8 py-20 text-center">

            <BookOpen className="mx-auto h-7 w-7 text-muted-foreground" />

            <p className="mt-4 font-display text-[22px] text-foreground">Nada encontrado</p>

            <p className="mt-2 text-[14px] text-muted-foreground">

              Tente ajustar os filtros ou limpar a busca.

            </p>

          </div>

        ) : (

          <>

            <p className="mb-6 text-[12px] text-muted-foreground">

              {filtered_list.length} {filtered_list.length === 1 ? 'livro encontrado' : 'livros encontrados'}

            </p>

            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">

              {filtered_list.map((book_entry: any) => (

                <BookCard key={book_entry.id} book_info={book_entry} />

              ))}

            </div>

          </>

        )}

      </div>

    </div>

  )

}

const LivrosPage: React.FC = () => {

  return (

    <Suspense fallback={<div className="min-h-[70vh]" />}>

      <LivrosInner />

    </Suspense>

  )

}

export default LivrosPage
