'use client'

import React, { useMemo } from 'react'

import { Library, BookCheck, BookOpen, Clock, TrendingUp } from 'lucide-react'

interface ReadingMetricsProps {

  shelf_items: any[]

}

const MINUTES_PER_PAGE = 1.8

const ReadingMetrics: React.FC<ReadingMetricsProps> = ({ shelf_items }) => {

  const metrics = useMemo(() => {

    const total_books = shelf_items.length

    let finished_count = 0

    let in_progress_count = 0

    let pages_read_total = 0

    const category_counts = new Map<string, number>()

    shelf_items.forEach((entry: any) => {

      const progress_data = entry.progress

      const last_page = progress_data?.last_page || 0

      const total_pages = progress_data?.total_pages || 0

      const is_finished = Boolean(progress_data?.finished)

      if (is_finished) {

        finished_count = finished_count + 1

        pages_read_total = pages_read_total + (total_pages || last_page || 0)

      }
      else if (last_page > 1) {

        in_progress_count = in_progress_count + 1

        pages_read_total = pages_read_total + last_page

      }

      const category_name = entry.livro?.categoria?.nome

      if (category_name) {

        category_counts.set(category_name, (category_counts.get(category_name) || 0) + 1)

      }

    })

    const minutes_estimate = pages_read_total * MINUTES_PER_PAGE

    const hours_value = Math.floor(minutes_estimate / 60)

    const minutes_remainder = Math.round(minutes_estimate - hours_value * 60)

    let top_category: { name: string; count: number } | null = null

    category_counts.forEach((count_value, name_value) => {

      if (!top_category || count_value > top_category.count) {

        top_category = { name: name_value, count: count_value }

      }

    })

    return {

      total_books,

      finished_count,

      in_progress_count,

      pages_read_total,

      hours_value,

      minutes_remainder,

      top_category

    }

  }, [shelf_items])

  if (shelf_items.length === 0) {

    return null

  }

  return (

    <section className="animate-fade-rise mb-12 rounded-3xl border border-border bg-card/60 p-6 sm:p-8">

      <div className="mb-6 flex items-end justify-between gap-3">

        <div>

          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            <TrendingUp className="h-3.5 w-3.5" /> Sua jornada

          </p>

          <h2 className="mt-2 font-display text-[clamp(1.4rem,3vw,2rem)] leading-[1.1] text-foreground">

            Pequena <span className="font-display-italic text-primary">biblioteca</span> em movimento

          </h2>

        </div>

      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-5">

        <div className="flex flex-col gap-2 bg-card px-5 py-4">

          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

            <Library className="h-3 w-3" /> obras

          </div>

          <p className="font-display text-[26px] leading-none text-foreground">{metrics.total_books}</p>

          <p className="text-[11px] text-muted-foreground">na sua estante</p>

        </div>

        <div className="flex flex-col gap-2 bg-card px-5 py-4">

          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

            <BookCheck className="h-3 w-3" /> concluídos

          </div>

          <p className="font-display text-[26px] leading-none text-foreground">{metrics.finished_count}</p>

          <p className="text-[11px] text-muted-foreground">{metrics.total_books > 0 ? `${Math.round((metrics.finished_count / metrics.total_books) * 100)}% da estante` : '—'}</p>

        </div>

        <div className="flex flex-col gap-2 bg-card px-5 py-4">

          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

            <BookOpen className="h-3 w-3" /> em leitura

          </div>

          <p className="font-display text-[26px] leading-none text-foreground">{metrics.in_progress_count}</p>

          <p className="text-[11px] text-muted-foreground">aguardando você</p>

        </div>

        <div className="flex flex-col gap-2 bg-card px-5 py-4">

          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

            <Clock className="h-3 w-3" /> tempo

          </div>

          <p className="font-display text-[26px] leading-none text-foreground">

            {metrics.hours_value > 0 ? `${metrics.hours_value}h` : `${metrics.minutes_remainder}min`}

            {metrics.hours_value > 0 && metrics.minutes_remainder > 0 ? <span className="text-[16px] text-muted-foreground"> {metrics.minutes_remainder}min</span> : null}

          </p>

          <p className="text-[11px] text-muted-foreground">{metrics.pages_read_total} páginas lidas</p>

        </div>

        <div className="col-span-2 flex flex-col gap-2 bg-card px-5 py-4 lg:col-span-1">

          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">

            <TrendingUp className="h-3 w-3" /> gênero favorito

          </div>

          <p className="font-display text-[20px] leading-tight text-foreground">

            {metrics.top_category ? (metrics.top_category as { name: string; count: number }).name : '—'}

          </p>

          <p className="text-[11px] text-muted-foreground">

            {metrics.top_category ? `${(metrics.top_category as { name: string; count: number }).count} ${(metrics.top_category as { name: string; count: number }).count === 1 ? 'livro' : 'livros'}` : 'sem dados ainda'}

          </p>

        </div>

      </div>

    </section>

  )

}

export default ReadingMetrics
