'use client'

import React, { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import Link from 'next/link'

import { TrendingUp, ShoppingBag, Award, BadgeDollarSign } from 'lucide-react'

import { useAuth } from '../../contexts/auth_context'

import { fetchSalesDashboard, type SalesPayload } from '../../services/sales_service'

const VendasPage: React.FC = () => {

  const router = useRouter()

  const { is_authenticated, user } = useAuth() as any

  const [data_payload, setDataPayload] = useState<SalesPayload | null>(null)

  const [is_loading, setIsLoading] = useState<boolean>(true)

  const [error_message, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {

    const token_exists = typeof window !== 'undefined' && localStorage.getItem('livraria_token')

    if (!token_exists && !is_authenticated) {

      router.push('/login')

    }

  }, [is_authenticated, router])

  useEffect(() => {

    let is_mounted = true

    const loadData = async () => {

      try {

        const result_data = await fetchSalesDashboard()

        if (is_mounted) {

          setDataPayload(result_data)

        }

      }
      catch (error_info: any) {

        console.error(error_info)

        if (is_mounted) {

          setErrorMessage(error_info?.response?.data?.error || 'Não foi possível carregar.')

        }

      }
      finally {

        if (is_mounted) {

          setIsLoading(false)

        }

      }

    }

    if (user) {

      loadData()

    }

    return () => { is_mounted = false }

  }, [user])

  const formatCurrency = (value_number: number) => {

    return value_number.toFixed(2).replace('.', ',')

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

  if (is_loading) {

    return (

      <div className="min-h-screen py-20">

        <div className="lirismo-container">

          <span className="block h-3 w-20 animate-pulse rounded-md bg-secondary/60" />

          <span className="mt-2 block h-12 w-1/3 animate-pulse rounded-md bg-secondary/70" />

          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">

            {[1, 2, 3].map((skeleton_idx) => (

              <div key={skeleton_idx} className="bg-card px-5 py-4">

                <span className="mb-2 block h-3 w-24 animate-pulse rounded-md bg-secondary/60" />

                <span className="block h-7 w-20 animate-pulse rounded-md bg-secondary/70" />

              </div>

            ))}

          </div>

          <div className="mt-12 rounded-3xl border border-border bg-card/60 p-6">

            {[1, 2, 3, 4, 5].map((skeleton_idx) => (

              <div key={skeleton_idx} className="border-b border-border/60 py-3 last:border-b-0">

                <span className="block h-4 w-1/2 animate-pulse rounded-md bg-secondary/60" />

                <span className="mt-1 block h-3 w-1/3 animate-pulse rounded-md bg-secondary/40" />

              </div>

            ))}

          </div>

        </div>

      </div>

    )

  }

  if (error_message) {

    return (

      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-2 px-4 text-center">

        <p className="font-display text-2xl text-foreground">Sem acesso</p>

        <p className="text-sm text-muted-foreground">{error_message}</p>

      </div>

    )

  }

  if (!data_payload) {

    return null

  }

  const is_admin = data_payload.scope === 'admin'

  const top_books = data_payload.summary.top_books || []

  return (

    <div className="min-h-screen py-20">

      <div className="lirismo-container">

        <header className="animate-fade-rise mb-12 flex flex-col gap-3">

          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            <TrendingUp className="h-3.5 w-3.5" /> Vendas

          </p>

          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-foreground">

            Suas <span className="font-display-italic text-primary">vendas</span>

          </h1>

          <p className="max-w-[64ch] text-[14px] leading-[1.65] text-muted-foreground">

            {is_admin

              ? 'Visão completa do que circula pela vitrine: transações aprovadas com leitor, livro e autor.'

              : 'Acompanhe quantas pessoas estão lendo cada uma das suas obras.'}

          </p>

        </header>

        <section className="mb-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">

          <div className="flex flex-col gap-2 bg-card px-5 py-5">

            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

              <ShoppingBag className="h-3 w-3" /> total de vendas

            </div>

            <p className="font-display text-[28px] leading-none text-foreground">{data_payload.summary.total_sales}</p>

          </div>

          <div className="flex flex-col gap-2 bg-card px-5 py-5">

            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

              <BadgeDollarSign className="h-3 w-3" /> receita total

            </div>

            <p className="font-display text-[28px] leading-none text-foreground">

              R$ {formatCurrency(data_payload.summary.total_revenue)}

            </p>

          </div>

          {top_books.length > 0 ? (

            <div className="col-span-2 flex flex-col gap-2 bg-card px-5 py-5 md:col-span-1">

              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

                <Award className="h-3 w-3" /> destaque

              </div>

              <p className="font-display text-[18px] leading-tight text-foreground">{top_books[0].titulo}</p>

              <p className="text-[11px] text-muted-foreground">{top_books[0].count} vendas · R$ {formatCurrency(top_books[0].revenue)}</p>

            </div>

          ) : null}

        </section>

        {!is_admin && top_books.length > 1 ? (

          <section className="mb-10">

            <p className="mb-4 flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.32em] text-foreground">

              <span className="h-px w-6 bg-primary/70" /> Por obra

            </p>

            <div className="overflow-hidden rounded-2xl border border-border">

              <table className="w-full text-left text-[13px]">

                <thead>

                  <tr className="border-b border-border bg-secondary/30 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">

                    <th className="px-5 py-3">Livro</th>

                    <th className="px-5 py-3">Vendas</th>

                    <th className="px-5 py-3">Receita</th>

                  </tr>

                </thead>

                <tbody>

                  {top_books.map((entry) => (

                    <tr key={entry.livro_id} className="border-b border-border/60 last:border-b-0">

                      <td className="px-5 py-3">

                        <Link href={`/book/${entry.livro_id}`} className="font-medium text-foreground hover:text-primary hover:underline">

                          {entry.titulo}

                        </Link>

                      </td>

                      <td className="px-5 py-3 text-foreground/80">{entry.count}</td>

                      <td className="px-5 py-3 text-foreground/80">R$ {formatCurrency(entry.revenue)}</td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </section>

        ) : null}

        <section>

          <p className="mb-4 flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.32em] text-foreground">

            <span className="h-px w-6 bg-primary/70" /> Histórico

          </p>

          {data_payload.items.length === 0 ? (

            <div className="rounded-3xl border border-dashed border-border bg-card/60 px-8 py-16 text-center">

              <ShoppingBag className="mx-auto h-7 w-7 text-muted-foreground" />

              <p className="mt-4 font-display text-[20px] text-foreground">Nenhuma venda registrada ainda</p>

              <p className="mt-2 text-[13px] text-muted-foreground">

                Conforme as compras forem aprovadas, aparecerão aqui.

              </p>

            </div>

          ) : (

            <div className="overflow-x-auto rounded-2xl border border-border">

              <table className="w-full min-w-[640px] text-left text-[13px]">

                <thead>

                  <tr className="border-b border-border bg-secondary/30 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">

                    <th className="px-5 py-3">Data</th>

                    <th className="px-5 py-3">Livro</th>

                    {is_admin ? <th className="px-5 py-3">Autor</th> : null}

                    <th className="px-5 py-3">Comprador</th>

                    <th className="px-5 py-3">Valor</th>

                  </tr>

                </thead>

                <tbody>

                  {data_payload.items.map((entry) => (

                    <tr key={entry.id} className="border-b border-border/60 last:border-b-0 hover:bg-secondary/20">

                      <td className="px-5 py-3 text-foreground/85">{formatDate(entry.paid_at || entry.createdAt)}</td>

                      <td className="px-5 py-3">

                        <Link href={`/book/${entry.livro.id}`} className="font-medium text-foreground hover:text-primary hover:underline">

                          {entry.livro.titulo}

                        </Link>

                      </td>

                      {is_admin ? (

                        <td className="px-5 py-3 text-foreground/85">

                          {entry.livro.autor ? (

                            <Link href={`/autor/${entry.livro.autor.id}`} className="hover:text-primary hover:underline">

                              {entry.livro.autor.nome}

                            </Link>

                          ) : '—'}

                        </td>

                      ) : null}

                      <td className="px-5 py-3 text-foreground/85">{entry.usuario.nome}</td>

                      <td className="px-5 py-3 font-medium text-foreground">R$ {formatCurrency(Number(entry.livro.preco))}</td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </div>

    </div>

  )

}

export default VendasPage
