'use client'

import React, { useEffect, useState } from 'react'

import Link from 'next/link'

import { Bookmark, X } from 'lucide-react'

import { useAuth } from '../contexts/auth_context'

import { getSaveLaterStorageKey } from '../lib/save_later'

interface SavedBook {

  id: string

  titulo: string

  capa?: string | null

  preco?: number

  autor?: { nome: string }

  categoria?: { nome: string }

}

const SaveLaterShelf: React.FC = () => {

  const { user } = useAuth() as any

  const storage_key = getSaveLaterStorageKey(user?.id)

  const [saved_list, setSavedList] = useState<SavedBook[]>([])

  const [is_ready, setIsReady] = useState<boolean>(false)

  useEffect(() => {

    if (typeof window === 'undefined' || !storage_key) {

      setIsReady(true)

      return

    }

    const stored_raw = localStorage.getItem(storage_key)

    const stored_list: SavedBook[] = stored_raw ? JSON.parse(stored_raw) : []

    setSavedList(stored_list)

    setIsReady(true)

  }, [storage_key])

  const removeFromList = (book_id: string) => {

    if (!storage_key) {

      return

    }

    const next_list = saved_list.filter((entry) => entry.id !== book_id)

    setSavedList(next_list)

    localStorage.setItem(storage_key, JSON.stringify(next_list))

  }

  if (!is_ready) {

    return null

  }

  return (

    <section className="rounded-3xl border border-border/60 bg-card/60 p-6 backdrop-blur sm:p-8">

      <div className="mb-6 flex items-end justify-between gap-3">

        <div>

          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            <Bookmark className="h-3.5 w-3.5" /> Para depois

          </p>

          <h2 className="mt-2 font-display text-[clamp(1.4rem,3vw,2rem)] leading-[1.1] text-foreground">

            Lista de <span className="font-display-italic text-primary">leitura futura</span>

          </h2>

        </div>

        <p className="hidden max-w-[28ch] text-[12px] leading-[1.5] text-muted-foreground sm:block">

          Sem compromisso. Quando bater a vontade, é um clique.

        </p>

      </div>

      {saved_list.length === 0 ? (

        <div className="rounded-2xl border border-dashed border-border bg-secondary/30 px-6 py-10 text-center">

          <p className="text-[14px] text-foreground/85">Nenhum título marcado ainda.</p>

          <p className="mt-1 text-[13px] text-muted-foreground">

            Em qualquer página de livro, toque em <span className="text-foreground/85">Salvar para depois</span>.

          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

          {saved_list.map((book_item) => (

            <article

              key={book_item.id}

              className="group relative flex items-center gap-3 rounded-2xl border border-transparent bg-secondary/40 p-3 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/65"

            >

              <Link

                href={`/book/${book_item.id}`}

                className="flex flex-1 items-center gap-3 cursor-pointer"

              >

                <div className="aspect-[3/4] h-16 w-12 shrink-0 overflow-hidden rounded-md bg-secondary">

                  {book_item.capa ? (

                    <img src={book_item.capa} alt={book_item.titulo} className="h-full w-full object-cover" />

                  ) : (

                    <div className="grid h-full w-full place-items-center font-display text-base text-muted-foreground/70">

                      {book_item.titulo.charAt(0)}

                    </div>

                  )}

                </div>

                <div className="flex min-w-0 flex-col">

                  <p className="truncate font-display text-[15px] leading-tight text-foreground">

                    {book_item.titulo}

                  </p>

                  <p className="truncate text-[12px] text-muted-foreground">

                    {book_item.autor?.nome || 'Autor desconhecido'}

                  </p>

                </div>

              </Link>

              <button

                type='button'

                aria-label={`Remover ${book_item.titulo} da lista`}

                onClick={() => removeFromList(book_item.id)}

                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-destructive"

              >

                <X className="h-3.5 w-3.5" />

              </button>

            </article>

          ))}

        </div>

      )}

    </section>

  )

}

export default SaveLaterShelf
