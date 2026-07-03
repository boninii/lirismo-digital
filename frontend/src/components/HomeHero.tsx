'use client'

import React from 'react'

import { useRouter } from 'next/navigation'

import { Search, X, ArrowDown } from 'lucide-react'

interface HomeHeroProps {

  search_query: string

  onSearchChange: (next_value: string) => void

  total_books: number

  total_categories?: number

}

const HomeHero: React.FC<HomeHeroProps> = ({ search_query, onSearchChange, total_books, total_categories }) => {

  const router = useRouter()

  const formatted_total = String(total_books).padStart(3, '0')

  const categories_label = total_categories ? `${total_categories} categorias` : 'múltiplas categorias'

  const handleSearchSubmit = () => {

    const trimmed_value = search_query.trim()

    if (trimmed_value.length === 0) {

      router.push('/livros')

      return

    }

    router.push(`/livros?q=${encodeURIComponent(trimmed_value)}`)

  }

  return (

    <section className="relative overflow-hidden border-b border-border/50 pb-16 pt-10 sm:pt-12">

      <div className="lirismo-container grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">

        <div className="md:col-span-7 lg:col-span-7 flex flex-col gap-6">

          <div className="animate-fade-rise flex items-center gap-3 text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            <span className="h-px w-10 bg-foreground/30" />

            Nº 001

            <span className="text-foreground/50">·</span>

            Vitrine de inverno

          </div>

          <h1 className="animate-fade-rise delay-step-1 font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.98] text-foreground">

            Uma livraria

            <br />

            digital feita

            <br />

            <span className="font-display-italic text-primary">para se demorar</span>

          </h1>

          <p className="animate-fade-rise delay-step-2 max-w-[58ch] text-[15px] leading-[1.7] text-foreground/75">

            Curadoria pequena, leitura sem pressa. Cada livro aqui passou por autores

            independentes, foi revisado e ganhou uma página. Compre, baixe e leia onde

            quiser, no ritmo que a sua tarde permitir.

          </p>

          <div className="animate-fade-rise delay-step-3 flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">

            <div className="relative w-full sm:max-w-md">

              <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />

              <input

                type='text'

                value={search_query}

                placeholder='Buscar por título... (Enter para abrir o catálogo)'

                onChange={(event_data) => onSearchChange(event_data.target.value)}

                onKeyDown={(event_data) => {

                  if (event_data.key === 'Enter') {

                    event_data.preventDefault()

                    handleSearchSubmit()

                  }

                }}

                className="w-full rounded-full border border-transparent bg-card/80 py-3 pl-11 pr-10 text-[14px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-[border-color,background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card focus:shadow-[0_0_0_4px_oklch(0.825_0.072_88_/_0.35)]"

              />

              {search_query && (

                <button

                  type='button'

                  aria-label='Limpar busca'

                  onClick={() => onSearchChange('')}

                  className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"

                >

                  <X className="h-3.5 w-3.5" />

                </button>

              )}

            </div>

            <a

              href='#vitrine'

              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent bg-secondary/60 px-4 py-2.5 text-[13px] text-foreground/85 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary"

            >

              Pular para a vitrine <ArrowDown className="h-3.5 w-3.5" />

            </a>

          </div>

        </div>

        <aside className="md:col-span-5 lg:col-span-4 lg:col-start-9 flex flex-col justify-end gap-6">

          <div className="animate-fade-rise delay-step-2 rounded-3xl border border-border/60 bg-card/70 p-6 backdrop-blur">

            <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">

              Catálogo agora

            </p>

            <p className="mt-3 font-display text-[64px] leading-none text-foreground">

              {formatted_total}

            </p>

            <p className="mt-2 text-[13px] text-foreground/70">

              títulos disponíveis em {categories_label}.

            </p>

            <div className="mt-5 h-px w-full bg-border" />

            <p className="mt-5 max-w-[34ch] text-[13px] leading-[1.6] text-muted-foreground">

              Atualizamos a curadoria a cada quinzena. Autores independentes mandam

              suas obras e nossa equipe revisa antes de publicar.

            </p>

          </div>

          <div className="animate-fade-rise delay-step-3 hidden flex-row items-end gap-6 pl-1 text-[12px] text-muted-foreground md:flex">

            <div>

              <p className="font-display text-[28px] leading-none text-foreground">∞</p>

              <p className="mt-1">leitura offline</p>

            </div>

            <div className="h-8 w-px bg-border" />

            <div>

              <p className="font-display text-[28px] leading-none text-foreground">PDF</p>

              <p className="mt-1">e EPUB em breve</p>

            </div>

          </div>

        </aside>

      </div>

    </section>

  )

}

export default HomeHero
