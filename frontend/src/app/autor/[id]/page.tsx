'use client'

import React, { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Star, Users, BookOpen } from 'lucide-react'

import BookCard from '../../../components/BookCard'

import { fetchAuthorPublicProfile, type AuthorPublicProfile } from '../../../services/author_service'

const AuthorPage: React.FC = () => {

  const params = useParams()

  const author_id = params.id as string

  const [profile_data, setProfileData] = useState<AuthorPublicProfile | null>(null)

  const [is_loading, setIsLoading] = useState<boolean>(true)

  const [error_message, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {

    let is_mounted = true

    const loadProfile = async () => {

      try {

        const data_value = await fetchAuthorPublicProfile(author_id)

        if (is_mounted) {

          setProfileData(data_value)

        }

      }
      catch (error_info: any) {

        console.error(error_info)

        if (is_mounted) {

          setErrorMessage(error_info?.response?.data?.error || 'Não foi possível abrir este perfil.')

        }

      }
      finally {

        if (is_mounted) {

          setIsLoading(false)

        }

      }

    }

    loadProfile()

    return () => { is_mounted = false }

  }, [author_id])

  if (is_loading) {

    return (

      <div className="min-h-screen py-20">

        <div className="lirismo-container">

          <span className="block h-3 w-20 animate-pulse rounded-md bg-secondary/60" />

          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">

            <div className="flex items-end gap-6">

              <span className="block h-28 w-28 animate-pulse rounded-3xl bg-secondary/70" />

              <div className="flex flex-col gap-3 pb-1">

                <span className="block h-12 w-64 animate-pulse rounded-md bg-secondary/70" />

                <span className="block h-3 w-40 animate-pulse rounded-md bg-secondary/50" />

              </div>

            </div>

            <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-border bg-border md:min-w-[440px]">

              {[1, 2, 3].map((skeleton_idx) => (

                <div key={skeleton_idx} className="bg-card px-5 py-4">

                  <span className="mb-2 block h-3 w-16 animate-pulse rounded-md bg-secondary/60" />

                  <span className="block h-7 w-12 animate-pulse rounded-md bg-secondary/70" />

                </div>

              ))}

            </div>

          </div>

          <div className="mt-16 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">

            {[1, 2, 3].map((skeleton_idx) => (

              <div key={skeleton_idx} className="flex flex-col gap-3">

                <span className="aspect-[3/4] animate-pulse rounded-2xl bg-secondary/70" />

                <span className="block h-4 w-2/3 animate-pulse rounded-md bg-secondary/60" />

                <span className="block h-3 w-1/3 animate-pulse rounded-md bg-secondary/50" />

              </div>

            ))}

          </div>

        </div>

      </div>

    )

  }

  if (error_message || !profile_data) {

    return (

      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-2 px-4 text-center">

        <p className="font-display text-2xl text-foreground">Autor não encontrado</p>

        <p className="text-sm text-muted-foreground">{error_message || 'Talvez o perfil tenha sido removido.'}</p>

      </div>

    )

  }

  const author_value = profile_data.author

  const stats_value = profile_data.stats

  const books_list = profile_data.books

  const formatYear = (iso_value: string) => {

    try {

      return new Date(iso_value).getFullYear()

    }
    catch {

      return ''

    }

  }

  return (

    <div className="min-h-screen py-20">

      <div className="lirismo-container">

        <p className="animate-fade-rise text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

          Autor

        </p>

        <header className="animate-fade-rise delay-step-1 mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">

          <div className="flex items-end gap-6">

            <div className="h-28 w-28 overflow-hidden rounded-3xl border border-border bg-secondary/70">

              {author_value.avatar ? (

                <img src={author_value.avatar} alt={author_value.nome} className="h-full w-full object-cover" />

              ) : (

                <div className="grid h-full w-full place-items-center font-display text-4xl text-foreground/70">

                  {author_value.nome?.charAt(0)?.toUpperCase()}

                </div>

              )}

            </div>

            <div className="flex flex-col gap-2 pb-1">

              <h1 className="font-display text-[clamp(2.4rem,5vw,3.4rem)] leading-[1.02] text-foreground">

                {author_value.nome}

              </h1>

              <p className="text-[12px] text-muted-foreground">

                publica desde {formatYear(author_value.createdAt)}

              </p>

            </div>

          </div>

          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-border bg-border md:min-w-[440px]">

            <div className="flex flex-col gap-1 bg-card px-5 py-4">

              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

                <BookOpen className="h-3 w-3" /> obras

              </div>

              <p className="font-display text-[26px] text-foreground">{stats_value.books_count}</p>

            </div>

            <div className="flex flex-col gap-1 bg-card px-5 py-4">

              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

                <Users className="h-3 w-3" /> leitores

              </div>

              <p className="font-display text-[26px] text-foreground">{stats_value.unique_readers}</p>

            </div>

            <div className="flex flex-col gap-1 bg-card px-5 py-4">

              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

                <Star className="h-3 w-3" /> média

              </div>

              <p className="font-display text-[26px] text-foreground">

                {stats_value.reviews_count > 0 ? stats_value.reviews_average.toFixed(1).replace('.', ',') : '—'}

              </p>

            </div>

          </div>

        </header>

        {author_value.bio ? (

          <section className="animate-fade-rise delay-step-2 mt-12 max-w-[64ch]">

            <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Sobre</p>

            <p className="mt-3 whitespace-pre-wrap text-[16px] leading-[1.75] text-foreground/85">

              {author_value.bio}

            </p>

          </section>

        ) : null}

        <section className="animate-fade-rise delay-step-3 mt-16 flex flex-col gap-8">

          <header className="flex items-end justify-between gap-3">

            <div>

              <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Obras publicadas</p>

              <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.05] text-foreground">

                {books_list.length === 1 ? '1 obra' : `${books_list.length} obras`}

              </h2>

            </div>

          </header>

          {books_list.length === 0 ? (

            <p className="text-[14px] text-muted-foreground">Nenhuma obra publicada ainda.</p>

          ) : (

            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">

              {books_list.map((book_entry: any) => (

                <BookCard key={book_entry.id} book_info={book_entry} />

              ))}

            </div>

          )}

        </section>

      </div>

    </div>

  )

}

export default AuthorPage
