'use client'

import React, { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import Link from 'next/link'

import { ShoppingBag, Loader2, Send, ArrowUpRight } from 'lucide-react'

import { toast } from 'sonner'

import { useAuth } from '../../contexts/auth_context'

import { fetchAllPurchases, type PurchaseRecord } from '../../services/purchase_service'

import { sendSupportMessage } from '../../services/support_service'

const STATUS_LABEL: Record<string, string> = {

  PENDENTE: 'Pendente',

  APROVADA: 'Aprovada',

  RECUSADA: 'Recusada',

  EXPIRADA: 'Expirada'

}

const STATUS_TONE: Record<string, string> = {

  PENDENTE: 'bg-amber-500/10 text-amber-600',

  APROVADA: 'bg-primary/15 text-primary',

  RECUSADA: 'bg-destructive/10 text-destructive',

  EXPIRADA: 'bg-muted-foreground/15 text-muted-foreground'

}

const ComprasPage: React.FC = () => {

  const { is_authenticated } = useAuth() as any

  const router = useRouter()

  const [purchases, setPurchases] = useState<PurchaseRecord[]>([])

  const [is_loading, setIsLoading] = useState<boolean>(true)

  const [support_subject, setSupportSubject] = useState<string>('')

  const [support_body, setSupportBody] = useState<string>('')

  const [is_sending_support, setIsSendingSupport] = useState<boolean>(false)

  useEffect(() => {

    const token_exists = typeof window !== 'undefined' && localStorage.getItem('livraria_token')

    if (!token_exists && !is_authenticated) {

      router.push('/login')

    }

  }, [is_authenticated, router])

  useEffect(() => {

    let is_mounted = true

    const loadPurchases = async () => {

      try {

        const response_data = await fetchAllPurchases()

        if (is_mounted) {

          setPurchases(response_data.items)

        }

      }
      catch (error_info) {

        console.error('Erro ao carregar compras:', error_info)

      }
      finally {

        if (is_mounted) {

          setIsLoading(false)

        }

      }

    }

    loadPurchases()

    return () => { is_mounted = false }

  }, [])

  const handleSubmitSupport = async (event_data: React.FormEvent) => {

    event_data.preventDefault()

    if (support_body.trim().length < 5) {

      toast.error('Escreva ao menos 5 caracteres.')

      return

    }

    setIsSendingSupport(true)

    try {

      await sendSupportMessage({ assunto: support_subject.trim() || undefined, corpo: support_body.trim() })

      setSupportSubject('')

      setSupportBody('')

      toast.success('Mensagem enviada. Vamos responder no seu e-mail.')

    }
    catch (error_info: any) {

      console.error(error_info)

      const error_message = error_info?.response?.data?.error || 'Não foi possível enviar.'

      toast.error(error_message)

    }
    finally {

      setIsSendingSupport(false)

    }

  }

  const formatDate = (iso_value: string | null) => {

    if (!iso_value) {

      return '—'

    }

    try {

      return new Date(iso_value).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

    }
    catch {

      return '—'

    }

  }

  return (

    <div className="min-h-screen py-20">

      <div className="lirismo-container">

        <header className="animate-fade-rise mb-12 flex flex-col gap-3">

          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            <ShoppingBag className="h-3.5 w-3.5" /> Pedidos

          </p>

          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-foreground">

            Suas <span className="font-display-italic text-primary">compras</span>

          </h1>

          <p className="max-w-[64ch] text-[14px] leading-[1.65] text-muted-foreground">

            Histórico de tudo que passou pelo seu carrinho. Caso tenha dúvida ou queira reclamar, deixa um recado pra gente ao lado.

          </p>

        </header>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">

          <section className="flex flex-col gap-4">

            {is_loading ? (

              <div className="flex flex-col gap-3">

                {[1, 2, 3].map((skeleton_idx) => (

                  <div key={skeleton_idx} className="flex items-center gap-4 rounded-3xl border border-border bg-card/60 p-5">

                    <span className="block h-16 w-12 animate-pulse rounded-md bg-secondary/70" />

                    <div className="flex flex-1 flex-col gap-2">

                      <span className="block h-4 w-1/2 animate-pulse rounded-md bg-secondary/60" />

                      <span className="block h-3 w-1/3 animate-pulse rounded-md bg-secondary/50" />

                    </div>

                  </div>

                ))}

              </div>

            ) : purchases.length === 0 ? (

              <div className="rounded-3xl border border-dashed border-border bg-card/60 px-8 py-16 text-center">

                <ShoppingBag className="mx-auto h-7 w-7 text-muted-foreground" />

                <p className="mt-4 font-display text-[22px] text-foreground">Você ainda não comprou nada</p>

                <Link

                  href='/'

                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-medium text-background hover:opacity-90"

                >

                  Explorar a vitrine

                </Link>

              </div>

            ) : (

              <ul className="flex flex-col gap-3">

                {purchases.map((entry) => (

                  <li

                    key={entry.id}

                    className="flex items-center gap-4 rounded-3xl border border-border bg-card/60 p-5 transition-colors hover:bg-card"

                  >

                    <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-secondary/70">

                      {entry.livro?.capa ? (

                        <img src={entry.livro.capa} alt={entry.livro.titulo} className="h-full w-full object-cover" />

                      ) : (

                        <div className="grid h-full w-full place-items-center font-display text-base text-foreground/70">

                          {entry.livro?.titulo?.charAt(0) || '?'}

                        </div>

                      )}

                    </div>

                    <div className="flex flex-1 flex-col gap-1.5">

                      <div className="flex items-center gap-2">

                        <Link

                          href={`/book/${entry.livro_id}`}

                          className="font-display text-[18px] leading-tight text-foreground underline-offset-4 hover:text-primary hover:underline"

                        >

                          {entry.livro?.titulo || 'Livro'}

                        </Link>

                        <span className={['rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em]', STATUS_TONE[entry.status] || STATUS_TONE.PENDENTE].join(' ')}>

                          {STATUS_LABEL[entry.status] || entry.status}

                        </span>

                      </div>

                      <p className="text-[12px] text-muted-foreground">

                        Pedido em {formatDate(entry.createdAt)}

                        {entry.paid_at ? ` · pago em ${formatDate(entry.paid_at)}` : ''}

                        {entry.payment_method ? ` · via ${entry.payment_method}` : ''}

                      </p>

                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">

                      <p className="font-display text-[18px] text-foreground">

                        R$ {Number(entry.livro?.preco || 0).toFixed(2).replace('.', ',')}

                      </p>

                      {entry.status === 'PENDENTE' && entry.payment_url ? (

                        <a

                          href={entry.payment_url}

                          target='_blank'

                          rel='noreferrer'

                          className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"

                        >

                          Pagar agora <ArrowUpRight className="h-3 w-3" />

                        </a>

                      ) : null}

                    </div>

                  </li>

                ))}

              </ul>

            )}

          </section>

          <aside className="flex flex-col gap-4 self-start rounded-3xl border border-border bg-card/60 p-6">

            <div>

              <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Fale com o suporte</p>

              <h2 className="mt-2 font-display text-[20px] leading-[1.15] text-foreground">

                Alguma dúvida ou problema?

              </h2>

              <p className="mt-1 text-[12px] leading-[1.55] text-muted-foreground">

                Responderemos no seu e-mail cadastrado em até 48h úteis.

              </p>

            </div>

            <form onSubmit={handleSubmitSupport} className="flex flex-col gap-2">

              <input

                type='text'

                value={support_subject}

                onChange={(event_data) => setSupportSubject(event_data.target.value.slice(0, 120))}

                placeholder='Assunto (opcional)'

                disabled={is_sending_support}

                className="w-full rounded-md border border-border/70 bg-background/40 px-3 py-2 text-[13px] text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-primary/40 disabled:opacity-60"

              />

              <textarea

                value={support_body}

                onChange={(event_data) => setSupportBody(event_data.target.value.slice(0, 2000))}

                placeholder='Conte o que aconteceu...'

                disabled={is_sending_support}

                rows={6}

                required

                className="w-full resize-none rounded-md border border-border/70 bg-background/40 px-3 py-2 text-[13px] text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-primary/40 disabled:opacity-60"

              />

              <div className="flex items-center justify-between">

                <p className="text-[11px] text-muted-foreground">{support_body.length} / 2000</p>

                <button

                  type='submit'

                  disabled={is_sending_support || support_body.trim().length < 5}

                  className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-[12px] font-medium text-background hover:opacity-90 enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"

                >

                  {is_sending_support ? (<><Loader2 className="h-3.5 w-3.5 animate-spin" /> Enviando...</>) : (<><Send className="h-3.5 w-3.5" /> Enviar</>)}

                </button>

              </div>

            </form>

          </aside>

        </div>

      </div>

    </div>

  )

}

export default ComprasPage
