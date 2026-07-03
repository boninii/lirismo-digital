'use client'

import React, { useEffect, useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import { BookOpen, Check } from 'lucide-react'

import { toast } from 'sonner'

import { useAuth } from '../../contexts/auth_context'

import { useUserShelf } from '../../hooks/useUserShelf'

import { getStaggerDelay } from '../../lib/motion'

import PdfFlipReader from '../../components/PdfFlipReader'

import ReadingMetrics from '../../components/ReadingMetrics'

import SaveLaterShelf from '../../components/SaveLaterShelf'

import { fetchCompraStatus } from '../../services/payment_service'

import { saveProgress } from '../../services/progress_service'

interface ActiveReader {

  pdf_url: string

  title: string

  livro_id: string

}

export default function Shelf() {

  const { is_authenticated } = useAuth()

  const router = useRouter()

  const search_params = useSearchParams()

  const { shelf_items: user_books, is_loading, setShelfItems, refetch } = useUserShelf()

  const [active_reader, setActiveReader] = useState<ActiveReader | null>(null)

  const [toggling_ids, setTogglingIds] = useState<Set<string>>(new Set())

  const handleToggleFinished = async (livro_id: string, next_value: boolean) => {

    if (toggling_ids.has(livro_id)) {

      return

    }

    setTogglingIds((previous_set) => {

      const next_set = new Set(previous_set)

      next_set.add(livro_id)

      return next_set

    })

    try {

      const result_data = await saveProgress(livro_id, { finished: next_value })

      setShelfItems((previous_list) => previous_list.map((item_entry: any) => {

        if (item_entry.livro_id !== livro_id) {

          return item_entry

        }

        return { ...item_entry, progress: result_data.progress }

      }))

      toast.success(next_value ? 'Marcado como concluído.' : 'Concluído desfeito.')

    }
    catch (error_info) {

      console.error(error_info)

      toast.error('Não foi possível atualizar.')

    }
    finally {

      setTogglingIds((previous_set) => {

        const next_set = new Set(previous_set)

        next_set.delete(livro_id)

        return next_set

      })

    }

  }

  useEffect(() => {

    const token_exists = typeof window !== 'undefined' && localStorage.getItem('livraria_token')

    if (!token_exists && !is_authenticated) {

      router.push('/login')

    }

  }, [is_authenticated, router])

  useEffect(() => {

    const payment_flag = search_params?.get('payment')

    if (payment_flag !== 'approved' || typeof window === 'undefined') {

      return

    }

    const pending_compra_id = localStorage.getItem('lirismo_pending_compra')

    if (!pending_compra_id) {

      return

    }

    let attempt_count = 0

    let polling_interval: any = null

    const stopPolling = () => {

      if (polling_interval) {

        clearInterval(polling_interval)

        polling_interval = null

      }

    }

    const checkStatus = async () => {

      attempt_count = attempt_count + 1

      try {

        const status_data = await fetchCompraStatus(pending_compra_id)

        if (status_data.status === 'APROVADA') {

          toast.success('Pagamento aprovado!', { description: 'Seu livro já está na estante.' })

          localStorage.removeItem('lirismo_pending_compra')

          stopPolling()

          window.history.replaceState({}, '', '/shelf')

          window.location.reload()

        }
        else if (status_data.status === 'RECUSADA' || status_data.status === 'EXPIRADA') {

          toast.error('Pagamento não concluído.')

          localStorage.removeItem('lirismo_pending_compra')

          stopPolling()

        }
        else if (attempt_count >= 12) {

          toast.info('Ainda processando o pagamento. Confira em alguns minutos.')

          stopPolling()

        }

      }
      catch (error_info) {

        console.error('Erro ao consultar pagamento:', error_info)

      }

    }

    checkStatus()

    polling_interval = setInterval(checkStatus, 3000)

    return () => stopPolling()

  }, [search_params])

  if (is_loading) {

    return (

      <div className="min-h-screen py-20">

        <div className="lirismo-container">

          <div className="mb-12 flex flex-col gap-3">

            <span className="block h-3 w-24 animate-pulse rounded-md bg-secondary/60" />

            <span className="block h-12 w-2/3 animate-pulse rounded-md bg-secondary/70" />

          </div>

          <div className="mb-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-5">

            {[1, 2, 3, 4, 5].map((skeleton_idx) => (

              <div key={skeleton_idx} className="bg-card px-5 py-4">

                <span className="mb-2 block h-3 w-16 animate-pulse rounded-md bg-secondary/60" />

                <span className="block h-7 w-12 animate-pulse rounded-md bg-secondary/70" />

              </div>

            ))}

          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {[1, 2, 3].map((skeleton_idx) => (

              <div key={skeleton_idx} className="rounded-3xl border border-border bg-card/70 p-6">

                <div className="flex items-start gap-4">

                  <span className="block h-16 w-12 animate-pulse rounded-md bg-secondary/70" />

                  <div className="flex flex-1 flex-col gap-2">

                    <span className="block h-3 w-16 animate-pulse rounded-md bg-secondary/60" />

                    <span className="block h-6 w-3/4 animate-pulse rounded-md bg-secondary/70" />

                    <span className="block h-3 w-1/3 animate-pulse rounded-md bg-secondary/50" />

                  </div>

                </div>

                <span className="mt-5 block h-1 w-full animate-pulse rounded-full bg-secondary/40" />

                <span className="mt-2 block h-3 w-1/2 animate-pulse rounded-md bg-secondary/40" />

                <span className="mt-4 block h-10 animate-pulse rounded-full bg-secondary/60" />

              </div>

            ))}

          </div>

        </div>

      </div>

    )

  }

  return (

    <div className="min-h-screen py-20">

      <div className="lirismo-container">

        <header className="animate-fade-rise mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

              Sua estante

            </p>

            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-foreground">

              O que você está <span className="font-display-italic text-primary">lendo</span>

            </h1>

          </div>

          <p className="max-w-sm text-[13px] leading-[1.65] text-muted-foreground">

            Suas compras ficam aqui para sempre. Volte ao livro de onde quiser.

          </p>

        </header>

        <ReadingMetrics shelf_items={user_books} />

        {user_books.length === 0 ? (

          <div className="animate-fade-rise rounded-3xl border border-dashed border-border bg-card/60 px-8 py-20 text-center">

            <BookOpen className="mx-auto h-7 w-7 text-muted-foreground" />

            <p className="mt-4 font-display text-[24px] text-foreground">Sua estante está vazia</p>

            <p className="mt-2 text-[14px] text-muted-foreground">

              Explore a vitrine e escolha o próximo livro.

            </p>

            <a

              href='/'

              className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90"

            >

              Ir para a vitrine

            </a>

          </div>

        ) : (

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {user_books.map((purchase_item: any, index_value: number) => (

              <article

                key={purchase_item.id}

                className="animate-fade-rise flex flex-col gap-4 rounded-3xl border border-border bg-card/70 p-6 backdrop-blur"

                style={{ animationDelay: getStaggerDelay(index_value, 70) }}

              >

                <div className="flex items-start gap-4">

                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-secondary/70">

                    {purchase_item.livro?.capa ? (

                      <img

                        src={purchase_item.livro.capa}

                        alt={purchase_item.livro?.titulo || 'Capa'}

                        className="h-full w-full object-cover"

                      />

                    ) : (

                      <div className="grid h-full w-full place-items-center font-display text-lg text-foreground/70">

                        {purchase_item.livro?.titulo?.charAt(0) || '?'}

                      </div>

                    )}

                  </div>

                  <div className="flex flex-col gap-1">

                    <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

                      Comprado

                    </p>

                    <a

                      href={purchase_item.livro?.id ? `/book/${purchase_item.livro.id}` : '#'}

                      className="font-display text-[22px] leading-[1.1] text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"

                    >

                      {purchase_item.livro?.titulo || 'Sem título'}

                    </a>

                    <p className="text-[13px] text-muted-foreground">

                      R$ {Number(purchase_item.livro?.preco || 0).toFixed(2).replace('.', ',')}

                    </p>

                  </div>

                </div>

                {(() => {

                  const total_pages_value = purchase_item.progress?.total_pages || null

                  const last_page_value = purchase_item.progress?.last_page || 0

                  const is_finished_value = Boolean(purchase_item.progress?.finished)

                  const raw_percent = total_pages_value && last_page_value > 0 ? Math.min(100, Math.round((last_page_value / total_pages_value) * 100)) : 0

                  const display_percent = is_finished_value ? 100 : raw_percent

                  const livro_id_value = purchase_item.livro_id || purchase_item.livro?.id

                  const is_toggling_this = livro_id_value ? toggling_ids.has(livro_id_value) : false

                  return (

                    <div className="mt-1 flex flex-col gap-2">

                      <div className="flex flex-col gap-1.5">

                        <div className="h-[3px] w-full overflow-hidden rounded-full bg-secondary/80">

                          <div

                            className={['h-full transition-all', is_finished_value ? 'bg-primary/80' : 'bg-primary'].join(' ')}

                            style={{ width: `${display_percent}%` }}

                          />

                        </div>

                        <p className="text-[11px] text-muted-foreground">

                          {is_finished_value ? 'Concluído' : (total_pages_value ? `${display_percent}% lido · página ${last_page_value || '—'} de ${total_pages_value}` : 'Ainda não aberto')}

                        </p>

                      </div>

                      <button

                        type='button'

                        onClick={() => livro_id_value && handleToggleFinished(livro_id_value, !is_finished_value)}

                        disabled={is_toggling_this || !livro_id_value}

                        aria-pressed={is_finished_value}

                        className="group inline-flex w-fit items-center gap-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"

                      >

                        <span

                          className={[

                            'inline-flex h-4 w-4 items-center justify-center rounded-md border transition-colors',

                            is_finished_value ? 'border-primary bg-primary text-background' : 'border-border bg-card group-hover:border-primary/50'

                          ].join(' ')}

                          aria-hidden='true'

                        >

                          {is_finished_value ? <Check className="h-3 w-3" strokeWidth={3} /> : null}

                        </span>

                        {is_toggling_this ? 'Atualizando...' : (is_finished_value ? 'Já li este livro' : 'Marcar como concluído')}

                      </button>

                    </div>

                  )

                })()}

                <button

                  type='button'

                  onClick={() => {

                    if (purchase_item.livro?.pdf) {

                      setActiveReader({ pdf_url: purchase_item.livro.pdf, title: purchase_item.livro?.titulo || 'Livro', livro_id: purchase_item.livro.id })

                    }

                  }}

                  disabled={!purchase_item.livro?.pdf}

                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground py-2.5 text-[13px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"

                >

                  {purchase_item.progress?.last_page && purchase_item.progress.last_page > 1 ? 'Continuar leitura' : 'Abrir leitura'}

                </button>

              </article>

            ))}

          </div>

        )}

        <div className="mt-20">

          <SaveLaterShelf />

        </div>

      </div>

      {active_reader && (

        <PdfFlipReader

          pdf_url={active_reader.pdf_url}

          book_title={active_reader.title}

          livro_id={active_reader.livro_id}

          onClose={async () => { await refetch(); setActiveReader(null) }}

        />

      )}

    </div>

  )

}
