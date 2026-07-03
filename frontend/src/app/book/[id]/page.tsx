'use client'

import React, { useState } from 'react'

import { useParams } from 'next/navigation'

import { ShoppingCart, BookOpen, Bookmark, Loader2 } from 'lucide-react'

import { toast } from 'sonner'

import BookCard from '../../../components/BookCard'

import BookSocialBlock from '../../../components/BookSocialBlock'

import PdfFlipReader from '../../../components/PdfFlipReader'

import { useBookDetail } from '../../../hooks/useBookDetail'

import { useOwnedBooks } from '../../../hooks/useOwnedBooks'

import { useAuth } from '../../../contexts/auth_context'

import { createCheckoutForBook } from '../../../services/payment_service'

import { getSaveLaterStorageKey } from '../../../lib/save_later'

const SingleBook: React.FC = () => {

  const params = useParams()

  const book_id = params.id as string

  const { book_data, related_books, is_loading: is_loading_book } = useBookDetail(book_id)

  const [is_social_loaded, setIsSocialLoaded] = useState<boolean>(false)

  const is_loading = is_loading_book || (Boolean(book_data) && !is_social_loaded)

  const { is_authenticated, user } = useAuth() as any

  const save_later_key = getSaveLaterStorageKey(user?.id)

  const { owned_set } = useOwnedBooks()

  const is_owned = book_data ? owned_set.has(book_data.id) : false

  const [is_sample_open, setIsSampleOpen] = useState<boolean>(false)

  const [is_saved_for_later, setIsSavedForLater] = useState<boolean>(false)

  const [is_creating_checkout, setIsCreatingCheckout] = useState<boolean>(false)

  const handleBuy = async () => {

    if (!book_data) {

      return

    }

    if (!is_authenticated) {

      toast.error('Você precisa estar logado para comprar.')

      return

    }

    setIsCreatingCheckout(true)

    try {

      const checkout_data = await createCheckoutForBook(book_data.id)

      localStorage.setItem('lirismo_pending_compra', checkout_data.compra_id)

      window.location.href = checkout_data.payment_url

    }
    catch (error_info: any) {

      console.error(error_info)

      const error_message = error_info?.response?.data?.error || 'Não foi possível iniciar o pagamento.'

      toast.error(error_message)

      setIsCreatingCheckout(false)

    }

  }

  const handleSaveForLater = () => {

    if (!book_data) {

      return

    }

    if (typeof window === 'undefined') {

      return

    }

    if (!save_later_key) { return }

    const stored_raw = localStorage.getItem(save_later_key)

    const stored_list: any[] = stored_raw ? JSON.parse(stored_raw) : []

    const already_saved = stored_list.some((entry) => entry.id === book_data.id)

    if (already_saved) {

      const next_list = stored_list.filter((entry) => entry.id !== book_data.id)

      localStorage.setItem(save_later_key, JSON.stringify(next_list))

      setIsSavedForLater(false)

    }
    else {

      const next_list = [...stored_list, {

        id: book_data.id,

        titulo: book_data.titulo,

        capa: book_data.capa,

        preco: book_data.preco,

        autor: book_data.autor,

        categoria: book_data.categoria

      }]

      localStorage.setItem(save_later_key, JSON.stringify(next_list))

      setIsSavedForLater(true)

    }

  }

  React.useEffect(() => {

    if (!book_data || typeof window === 'undefined') {

      return

    }

    if (!save_later_key) { return }

    const stored_raw = localStorage.getItem(save_later_key)

    const stored_list: any[] = stored_raw ? JSON.parse(stored_raw) : []

    setIsSavedForLater(stored_list.some((entry) => entry.id === book_data.id))

  }, [book_data])

  if (is_loading_book) {

    return (

      <div className="min-h-screen py-20">

        <div className="lirismo-container">

          <span className="block h-7 w-32 animate-pulse rounded-full bg-secondary/60" />

          <div className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-14">

            <aside className="md:col-span-5 lg:col-span-4">

              <div className="sticky top-28 flex flex-col gap-6">

                <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-secondary/70" />

                <div className="flex flex-col gap-2.5">

                  <span className="block h-12 animate-pulse rounded-full bg-secondary/60" />

                  <span className="block h-12 animate-pulse rounded-full bg-secondary/50" />

                  <span className="block h-9 w-1/2 animate-pulse rounded-full bg-secondary/40" />

                </div>

              </div>

            </aside>

            <article className="md:col-span-7 lg:col-span-8 flex flex-col gap-10">

              <header className="flex flex-col gap-3">

                <span className="block h-12 w-3/4 animate-pulse rounded-md bg-secondary/70" />

                <span className="block h-4 w-1/2 animate-pulse rounded-md bg-secondary/50" />

              </header>

              <section className="flex flex-col gap-3">

                <span className="block h-3 w-20 animate-pulse rounded-md bg-secondary/50" />

                <span className="block h-4 w-full animate-pulse rounded-md bg-secondary/50" />

                <span className="block h-4 w-full animate-pulse rounded-md bg-secondary/50" />

                <span className="block h-4 w-2/3 animate-pulse rounded-md bg-secondary/50" />

              </section>

              <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">

                {[1, 2, 3, 4].map((skeleton_idx) => (

                  <div key={skeleton_idx} className="bg-card p-5">

                    <span className="block h-3 w-16 animate-pulse rounded-md bg-secondary/50" />

                    <span className="mt-3 block h-6 w-12 animate-pulse rounded-md bg-secondary/60" />

                  </div>

                ))}

              </section>

              <section className="flex flex-col gap-5">

                <span className="block h-3 w-28 animate-pulse rounded-md bg-secondary/50" />

                <span className="block h-8 w-1/3 animate-pulse rounded-md bg-secondary/60" />

                <div className="rounded-2xl border border-border bg-card/60 p-5">

                  <span className="block h-3 w-48 animate-pulse rounded-md bg-secondary/50" />

                  <div className="mt-3 flex items-center gap-1.5">

                    {[1, 2, 3, 4, 5].map((skeleton_idx) => (

                      <span key={skeleton_idx} className="block h-7 w-7 animate-pulse rounded-full bg-secondary/50" />

                    ))}

                  </div>

                </div>

              </section>

            </article>

          </div>

        </div>

      </div>

    )

  }

  if (!book_data) {

    return (

      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-2 px-4 text-center">

        <p className="font-display text-2xl text-foreground">Livro não encontrado</p>

        <p className="text-sm text-muted-foreground">Talvez o título tenha sido removido da vitrine.</p>

      </div>

    )

  }

  const formatted_price = Number(book_data.preco).toFixed(2).replace('.', ',')

  const visible_related = related_books.filter((entry: any) => !owned_set.has(entry.id))

  return (

    <>

      {is_loading ? (

        <div className="min-h-screen py-20">

          <div className="lirismo-container">

            <span className="block h-7 w-32 animate-pulse rounded-full bg-secondary/60" />

            <div className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-14">

              <aside className="md:col-span-5 lg:col-span-4">

                <div className="sticky top-28 flex flex-col gap-6">

                  <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-secondary/70" />

                  <div className="flex flex-col gap-2.5">

                    <span className="block h-12 animate-pulse rounded-full bg-secondary/60" />

                    <span className="block h-12 animate-pulse rounded-full bg-secondary/50" />

                    <span className="block h-9 w-1/2 animate-pulse rounded-full bg-secondary/40" />

                  </div>

                </div>

              </aside>

              <article className="md:col-span-7 lg:col-span-8 flex flex-col gap-10">

                <header className="flex flex-col gap-3">

                  <span className="block h-12 w-3/4 animate-pulse rounded-md bg-secondary/70" />

                  <span className="block h-4 w-1/2 animate-pulse rounded-md bg-secondary/50" />

                </header>

                <section className="flex flex-col gap-3">

                  <span className="block h-3 w-20 animate-pulse rounded-md bg-secondary/50" />

                  <span className="block h-4 w-full animate-pulse rounded-md bg-secondary/50" />

                  <span className="block h-4 w-full animate-pulse rounded-md bg-secondary/50" />

                  <span className="block h-4 w-2/3 animate-pulse rounded-md bg-secondary/50" />

                </section>

                <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">

                  {[1, 2, 3, 4].map((skeleton_idx) => (

                    <div key={skeleton_idx} className="bg-card p-5">

                      <span className="block h-3 w-16 animate-pulse rounded-md bg-secondary/50" />

                      <span className="mt-3 block h-6 w-12 animate-pulse rounded-md bg-secondary/60" />

                    </div>

                  ))}

                </section>

                <section className="flex flex-col gap-5">

                  <span className="block h-3 w-28 animate-pulse rounded-md bg-secondary/50" />

                  <span className="block h-8 w-1/3 animate-pulse rounded-md bg-secondary/60" />

                  <div className="rounded-2xl border border-border bg-card/60 p-5">

                    <span className="block h-3 w-48 animate-pulse rounded-md bg-secondary/50" />

                    <div className="mt-3 flex items-center gap-1.5">

                      {[1, 2, 3, 4, 5].map((skeleton_idx) => (

                        <span key={skeleton_idx} className="block h-7 w-7 animate-pulse rounded-full bg-secondary/50" />

                      ))}

                    </div>

                  </div>

                </section>

              </article>

            </div>

          </div>

        </div>

      ) : null}

      <div className="min-h-screen py-20" style={{ display: is_loading ? 'none' : 'block' }}>

        <div className="lirismo-container">

        <span className="animate-fade-rise inline-flex items-center rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-primary/85">

          {book_data.categoria?.nome || 'Catálogo'}

        </span>

        <div className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-14">

          <aside className="animate-fade-rise delay-step-1 md:col-span-5 lg:col-span-4">

            <div className="sticky top-28 flex flex-col gap-6">

              <div className="overflow-hidden rounded-2xl border border-border/70 bg-secondary/40 shadow-[0_30px_60px_-30px_oklch(0.30_0.030_60_/_0.45)]">

                <div className="aspect-[2/3] w-full">

                  {book_data.capa ? (

                    <img

                      src={book_data.capa}

                      alt={book_data.titulo}

                      className="h-full w-full object-cover"

                    />

                  ) : (

                    <div className="grid h-full w-full place-items-center font-display text-5xl text-muted-foreground/70">

                      {book_data.titulo?.charAt(0)}

                    </div>

                  )}

                </div>

              </div>

              <div className="flex flex-col gap-2.5">

                {is_owned ? (

                  <a

                    href='/shelf'

                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground text-[14px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90"

                  >

                    <BookOpen className="h-4 w-4" /> Abrir na estante

                  </a>

                ) : (

                  <button

                    type='button'

                    onClick={handleBuy}

                    disabled={is_creating_checkout}

                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground text-[14px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"

                  >

                    {is_creating_checkout ? (

                      <>

                        <Loader2 className="h-4 w-4 animate-spin" /> Preparando...

                      </>

                    ) : (

                      <>

                        <ShoppingCart className="h-4 w-4" /> Comprar por R$ {formatted_price}

                      </>

                    )}

                  </button>

                )}

                <button

                  type='button'

                  onClick={() => setIsSampleOpen(true)}

                  disabled={!book_data.pdf}

                  className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent bg-secondary/60 text-[14px] text-foreground transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"

                >

                  <BookOpen className="h-4 w-4 text-primary" /> Ler amostra

                </button>

                <button

                  type='button'

                  onClick={handleSaveForLater}

                  className={[

                    'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-[13px] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)]',

                    is_saved_for_later

                      ? 'text-primary hover:text-primary/80'

                      : 'text-muted-foreground hover:text-foreground'

                  ].join(' ')}

                >

                  <Bookmark className={['h-4 w-4', is_saved_for_later ? 'fill-current' : ''].join(' ')} />

                  {is_saved_for_later ? 'Guardado para depois' : 'Salvar para depois'}

                </button>

              </div>

            </div>

          </aside>

          <article className="animate-fade-rise delay-step-2 md:col-span-7 lg:col-span-8 flex flex-col gap-10">

            <header className="flex flex-col gap-3">

              <h1 className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] text-foreground">

                {book_data.titulo}

              </h1>

              <p className="text-[14px] text-muted-foreground">

                por {book_data.autor_id ? (

                  <a

                    href={`/autor/${book_data.autor_id}`}

                    className="text-foreground/85 underline-offset-4 transition-colors hover:text-primary hover:underline"

                  >

                    {book_data.autor?.nome || 'Autor desconhecido'}

                  </a>

                ) : (

                  <span className="text-foreground/85">{book_data.autor?.nome || 'Autor desconhecido'}</span>

                )}

              </p>

            </header>

            <section className="flex flex-col gap-4">

              <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">

                Sinopse

              </p>

              <p className="max-w-[68ch] whitespace-pre-wrap text-[16px] leading-[1.75] text-foreground/85">

                {book_data.sinopse}

              </p>

            </section>

            <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">

              <div className="bg-card p-5">

                <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Páginas</p>

                <p className="mt-2 font-display text-[22px] text-foreground">{book_data.paginas || '—'}</p>

              </div>

              <div className="bg-card p-5">

                <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Editora</p>

                <p className="mt-2 font-display text-[18px] text-foreground">{book_data.editora || 'Independente'}</p>

              </div>

              <div className="bg-card p-5">

                <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Idioma</p>

                <p className="mt-2 font-display text-[18px] text-foreground">{book_data.idioma || 'Português'}</p>

              </div>

              <div className="bg-card p-5">

                <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Publicado</p>

                <p className="mt-2 font-display text-[18px] text-foreground">{book_data.ano_publicacao || '—'}</p>

              </div>

            </section>

            <section className="pt-2">

              <BookSocialBlock livro_id={book_data.id} onLoadComplete={() => setIsSocialLoaded(true)} />

            </section>

            {visible_related.length > 0 && (

              <section className="flex flex-col gap-6 pt-4">

                <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">

                  Você também pode gostar

                </p>

                <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2">

                  {visible_related.map((related_book: any) => (

                    <BookCard key={related_book.id} book_info={related_book} />

                  ))}

                </div>

              </section>

            )}

          </article>

        </div>

      </div>

      {is_sample_open && book_data.pdf && (

        <PdfFlipReader

          pdf_url={book_data.pdf}

          book_title={book_data.titulo}

          page_limit={5}

          onClose={() => setIsSampleOpen(false)}

        />

      )}

      </div>

    </>

  )

}

export default SingleBook
