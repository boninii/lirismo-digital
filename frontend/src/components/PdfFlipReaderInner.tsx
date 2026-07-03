'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import dynamic from 'next/dynamic'

import { ChevronLeft, ChevronRight, X, StickyNote, Trash2, Save, ZoomIn, ZoomOut, BookOpenText, ScrollText, Plus } from 'lucide-react'

import { Document, Page, pdfjs } from 'react-pdf'

import { toast } from 'sonner'

import 'react-pdf/dist/Page/AnnotationLayer.css'

import { fetchProgress, saveProgress } from '../services/progress_service'

import { fetchAnnotations, createAnnotation as createAnnotationApi, updateAnnotation as updateAnnotationApi, deleteAnnotation as deleteAnnotationApi, type Annotation } from '../services/annotation_service'

if (typeof window !== 'undefined') {

  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

}

const HTMLFlipBook = dynamic(() => import('react-pageflip'), { ssr: false }) as any

type ViewMode = 'flip' | 'scroll'

interface PdfFlipReaderProps {

  pdf_url: string

  book_title: string

  livro_id?: string

  page_limit?: number

  onClose: () => void | Promise<void>

}

const COLOR_OPTIONS = [

  { id: 'amber', tone: 'oklch(0.92 0.10 85)', dot: 'oklch(0.85 0.13 80)' },

  { id: 'sage', tone: 'oklch(0.90 0.06 150)', dot: 'oklch(0.78 0.10 150)' },

  { id: 'rose', tone: 'oklch(0.92 0.07 25)', dot: 'oklch(0.80 0.13 25)' },

  { id: 'sky', tone: 'oklch(0.91 0.07 230)', dot: 'oklch(0.78 0.12 230)' }

]

const ZOOM_STEPS = [1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0]

const PdfFlipReader: React.FC<PdfFlipReaderProps> = ({ pdf_url, book_title, livro_id, page_limit, onClose }) => {

  const flip_book_ref = useRef<any>(null)

  const reader_root_ref = useRef<HTMLDivElement | null>(null)

  const scroll_container_ref = useRef<HTMLDivElement | null>(null)

  const page_element_refs = useRef<Map<number, HTMLDivElement>>(new Map())

  const last_saved_page_ref = useRef<number>(0)

  const total_persisted_ref = useRef<boolean>(false)

  const can_track = Boolean(livro_id) && !page_limit

  const [view_mode, setViewMode] = useState<ViewMode>('flip')

  const [zoom_index, setZoomIndex] = useState<number>(0)

  const [total_pages, setTotalPages] = useState<number>(0)

  const [current_page, setCurrentPage] = useState<number>(1)

  const [base_size, setBaseSize] = useState<{ width: number; height: number }>({ width: 420, height: 580 })

  const [page_aspect_ratio, setPageAspectRatio] = useState<number>(1.414)

  const [is_ready, setIsReady] = useState<boolean>(false)

  const [start_page_index, setStartPageIndex] = useState<number>(0)

  const [is_progress_loaded, setIsProgressLoaded] = useState<boolean>(false)

  const [annotations, setAnnotations] = useState<Annotation[]>([])

  const [is_panel_open, setIsPanelOpen] = useState<boolean>(false)

  const [is_form_open, setIsFormOpen] = useState<boolean>(false)

  const [form_page, setFormPage] = useState<string>('1')

  const [form_text, setFormText] = useState<string>('')

  const [form_color, setFormColor] = useState<string>('amber')

  const [is_saving_form, setIsSavingForm] = useState<boolean>(false)

  const [deleting_ids, setDeletingIds] = useState<Set<string>>(new Set())

  const [is_closing, setIsClosing] = useState<boolean>(false)

  const [page_input_value, setPageInputValue] = useState<string>('1')

  const [is_editing_page, setIsEditingPage] = useState<boolean>(false)

  const zoom_value = ZOOM_STEPS[zoom_index]

  useEffect(() => {

    if (!is_editing_page) {

      setPageInputValue(String(current_page))

    }

  }, [current_page, is_editing_page])

  const can_zoom_in = zoom_index < ZOOM_STEPS.length - 1

  const can_zoom_out = zoom_index > 0

  // Tamanho base da página em função da viewport e do modo
  useEffect(() => {

    const updateSize = () => {

      const viewport_width = window.innerWidth

      const vertical_budget = window.innerHeight - 200

      const slots = view_mode === 'flip' && viewport_width >= 1024 ? 2 : 1

      const horizontal_budget = viewport_width - 96

      const max_width_per_slot = Math.min(560, Math.floor(horizontal_budget / slots))

      const height_from_width = Math.round(max_width_per_slot * page_aspect_ratio)

      let final_height: number

      let final_width: number

      if (view_mode === 'scroll') {

        const fit_height = vertical_budget

        const width_from_height = Math.round(fit_height / page_aspect_ratio)

        const fit_width = Math.min(560, width_from_height, horizontal_budget)

        final_height = Math.round(fit_width * page_aspect_ratio)

        final_width = fit_width

      }
      else if (height_from_width <= vertical_budget) {

        final_height = height_from_width

        final_width = max_width_per_slot

      }
      else {

        final_height = vertical_budget

        final_width = Math.round(vertical_budget / page_aspect_ratio)

      }

      setBaseSize({ width: final_width, height: final_height })

    }

    updateSize()

    window.addEventListener('resize', updateSize)

    return () => window.removeEventListener('resize', updateSize)

  }, [page_aspect_ratio, view_mode])

  // Persistir progresso
  const persistProgress = useCallback(async (last_page_value: number, total_pages_value: number) => {

    if (!can_track || !livro_id) {

      return

    }

    if (last_saved_page_ref.current === last_page_value) {

      return

    }

    last_saved_page_ref.current = last_page_value

    try {

      await saveProgress(livro_id, { last_page: last_page_value, total_pages: total_pages_value })

    }
    catch (error_info) {

      console.error('Erro ao salvar progresso:', error_info)

    }

  }, [can_track, livro_id])

  // Buscar progresso e anotações
  useEffect(() => {

    if (!can_track || !livro_id) {

      setIsProgressLoaded(true)

      return

    }

    const loadServerState = async () => {

      try {

        const [progress_data, annotations_data] = await Promise.all([

          fetchProgress(livro_id),

          fetchAnnotations(livro_id)

        ])

        if (progress_data.progress?.last_page && progress_data.progress.last_page > 1) {

          setStartPageIndex(progress_data.progress.last_page - 1)

          setCurrentPage(progress_data.progress.last_page)

          last_saved_page_ref.current = progress_data.progress.last_page

        }

        setAnnotations(annotations_data.items)

      }
      catch (error_info) {

        console.error('Erro ao buscar progresso/anotações:', error_info)

      }
      finally {

        setIsProgressLoaded(true)

      }

    }

    loadServerState()

  }, [can_track, livro_id])

  // Teclado: Esc, ←, →
  useEffect(() => {

    const handleKey = (event_data: KeyboardEvent) => {

      if (event_data.key === 'Escape') {

        if (is_form_open) {

          setIsFormOpen(false)

          return

        }

        onClose()

        return

      }

      const target = event_data.target as HTMLElement | null

      const tag = target?.tagName?.toLowerCase()

      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {

        return

      }

      if (event_data.key === 'ArrowRight') {

        handleNext()

      }
      else if (event_data.key === 'ArrowLeft') {

        handlePrev()

      }

    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [is_form_open, onClose, view_mode, total_pages, current_page])

  // Ctrl + scroll → zoom
  useEffect(() => {

    const handleWheel = (event_data: WheelEvent) => {

      if (!event_data.ctrlKey && !event_data.metaKey) {

        return

      }

      event_data.preventDefault()

      if (event_data.deltaY < 0) {

        setZoomIndex((previous_value) => Math.min(ZOOM_STEPS.length - 1, previous_value + 1))

      }
      else {

        setZoomIndex((previous_value) => Math.max(0, previous_value - 1))

      }

    }

    const root_element = reader_root_ref.current

    if (!root_element) {

      return

    }

    root_element.addEventListener('wheel', handleWheel, { passive: false })

    return () => root_element.removeEventListener('wheel', handleWheel)

  }, [])

  // No modo scroll, IntersectionObserver detecta página visível
  useEffect(() => {

    if (view_mode !== 'scroll' || !is_ready) {

      return

    }

    const root_element = scroll_container_ref.current

    if (!root_element) {

      return

    }

    const observer = new IntersectionObserver((entries_list) => {

      let best_entry: IntersectionObserverEntry | null = null

      entries_list.forEach((entry_item) => {

        if (entry_item.isIntersecting) {

          if (!best_entry || entry_item.intersectionRatio > best_entry.intersectionRatio) {

            best_entry = entry_item

          }

        }

      })

      if (best_entry) {

        const page_number_value = Number((best_entry as IntersectionObserverEntry).target.getAttribute('data-page-number'))

        if (page_number_value) {

          setCurrentPage(page_number_value)

          persistProgress(page_number_value, total_pages)

        }

      }

    }, { root: root_element, threshold: [0.4, 0.6, 0.8] })

    page_element_refs.current.forEach((element_ref) => observer.observe(element_ref))

    return () => observer.disconnect()

  }, [view_mode, is_ready, total_pages, persistProgress])

  // Ao entrar no scroll com progresso, alinhar à página atual
  useEffect(() => {

    if (view_mode !== 'scroll' || !is_ready || !is_progress_loaded) {

      return

    }

    const target_element = page_element_refs.current.get(current_page)

    if (target_element) {

      target_element.scrollIntoView({ block: 'start' })

    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view_mode, is_ready, is_progress_loaded])

  const handleDocumentLoad = async (data: any) => {

    const limit_value = page_limit ? Math.min(data.numPages, page_limit) : data.numPages

    setTotalPages(limit_value)

    try {

      const first_page = await data.getPage(1)

      const viewport = first_page.getViewport({ scale: 1 })

      const ratio_value = viewport.height / viewport.width

      if (ratio_value > 0 && Math.abs(ratio_value - page_aspect_ratio) > 0.005) {

        setPageAspectRatio(ratio_value)

      }

    }
    catch (error_info) {

      console.error('Erro ao medir página do PDF:', error_info)

    }

    setIsReady(true)

    if (can_track && livro_id && !total_persisted_ref.current) {

      total_persisted_ref.current = true

      try {

        const next_last = last_saved_page_ref.current || 1

        await saveProgress(livro_id, { last_page: next_last, total_pages: limit_value })

      }
      catch (error_info) {

        console.error('Erro ao salvar total de páginas:', error_info)

      }

    }

  }

  const visible_pages = useMemo(() => {

    return Array.from({ length: total_pages }, (_, index_value) => index_value + 1)

  }, [total_pages])

  const goToScrollPage = (target_page: number) => {

    const safe_page = Math.max(1, Math.min(total_pages, target_page))

    const target_element = page_element_refs.current.get(safe_page)

    if (target_element) {

      target_element.scrollIntoView({ behavior: 'smooth', block: 'start' })

      setCurrentPage(safe_page)

      persistProgress(safe_page, total_pages)

    }

  }

  const handlePrev = () => {

    if (view_mode === 'scroll') {

      goToScrollPage(current_page - 1)

      return

    }

    flip_book_ref.current?.pageFlip()?.flipPrev()

  }

  const handleNext = () => {

    if (view_mode === 'scroll') {

      goToScrollPage(current_page + 1)

      return

    }

    flip_book_ref.current?.pageFlip()?.flipNext()

  }

  const onFlip = () => {

    const flip_instance = flip_book_ref.current?.pageFlip()

    if (!flip_instance) {

      return

    }

    const current_index = flip_instance.getCurrentPageIndex?.() ?? 0

    setCurrentPage(current_index + 1)

    persistProgress(current_index + 1, total_pages)

  }

  const onInit = () => {

    onFlip()

  }

  const goToPage = (page_number: number) => {

    if (view_mode === 'scroll') {

      goToScrollPage(page_number)

      return

    }

    const flip_instance = flip_book_ref.current?.pageFlip()

    if (!flip_instance) {

      return

    }

    flip_instance.flip(Math.max(0, page_number - 1))

  }

  const handleCloseReader = async () => {

    if (is_closing) {

      return

    }

    if (!can_track || !livro_id) {

      setIsClosing(true)

      try {

        await onClose()

      }
      finally {

        setIsClosing(false)

      }

      return

    }

    setIsClosing(true)

    try {

      const safe_page = Math.max(1, current_page)

      last_saved_page_ref.current = -1

      await saveProgress(livro_id, { last_page: safe_page, total_pages: total_pages || undefined })

    }
    catch (error_info) {

      console.error('Falha ao salvar progresso ao sair:', error_info)

    }

    try {

      await onClose()

    }
    finally {

      setIsClosing(false)

    }

  }

  const handlePageInputCommit = () => {

    setIsEditingPage(false)

    const parsed_value = parseInt(page_input_value, 10)

    if (!Number.isFinite(parsed_value) || parsed_value < 1) {

      setPageInputValue(String(current_page))

      return

    }

    const safe_value = total_pages > 0 ? Math.min(parsed_value, total_pages) : parsed_value

    if (safe_value === current_page) {

      setPageInputValue(String(current_page))

      return

    }

    goToPage(safe_value)

  }

  const handleOpenForm = () => {

    setFormPage(String(current_page))

    setFormText('')

    setFormColor('amber')

    setIsFormOpen(true)

    setIsPanelOpen(true)

  }

  const handleSaveForm = async () => {

    if (!livro_id || is_saving_form) {

      return

    }

    const parsed_page = parseInt(form_page, 10)

    if (!Number.isFinite(parsed_page) || parsed_page < 1) {

      toast.error('Número da página inválido.')

      return

    }

    const final_page = total_pages > 0 ? Math.min(parsed_page, total_pages) : parsed_page

    if (!form_text.trim()) {

      toast.error('Escreva algo na anotação.')

      return

    }

    setIsSavingForm(true)

    try {

      const result_data = await createAnnotationApi({

        livro_id: livro_id,

        page_number: final_page,

        highlight_text: form_text.trim(),

        note_text: null,

        color: form_color

      })

      setAnnotations((previous_list) => [...previous_list, result_data.annotation])

      setIsFormOpen(false)

      setFormText('')

      toast.success('Anotação salva.')

    }
    catch (error_info) {

      console.error(error_info)

      toast.error('Não foi possível salvar.')

    }
    finally {

      setIsSavingForm(false)

    }

  }

  const handleAnnotationDelete = async (annotation_id: string) => {

    if (deleting_ids.has(annotation_id)) {

      return

    }

    setDeletingIds((previous_set) => {

      const next_set = new Set(previous_set)

      next_set.add(annotation_id)

      return next_set

    })

    try {

      await deleteAnnotationApi(annotation_id)

      setAnnotations((previous_list) => previous_list.filter((entry) => entry.id !== annotation_id))

    }
    catch (error_info) {

      console.error(error_info)

      toast.error('Falha ao excluir anotação.')

    }
    finally {

      setDeletingIds((previous_set) => {

        const next_set = new Set(previous_set)

        next_set.delete(annotation_id)

        return next_set

      })

    }

  }

  const handleAnnotationColorChange = async (annotation_id: string, next_color: string) => {

    try {

      const result_data = await updateAnnotationApi(annotation_id, { color: next_color })

      setAnnotations((previous_list) => previous_list.map((entry) => entry.id === annotation_id ? result_data.annotation : entry))

    }
    catch (error_info) {

      console.error(error_info)

      toast.error('Falha ao atualizar anotação.')

    }

  }

  const colorTone = (color_id: string) => {

    return COLOR_OPTIONS.find((entry) => entry.id === color_id)?.tone || COLOR_OPTIONS[0].tone

  }

  const setPageRef = (page_number: number) => (element: HTMLDivElement | null) => {

    if (element) {

      page_element_refs.current.set(page_number, element)

    }
    else {

      page_element_refs.current.delete(page_number)

    }

  }

  const flip_page_size = useMemo(() => {

    return {

      width: Math.round(base_size.width * zoom_value),

      height: Math.round(base_size.height * zoom_value)

    }

  }, [base_size, zoom_value])

  const scroll_page_width = Math.round(base_size.width * zoom_value)

  return (

    <div ref={reader_root_ref} className="fixed inset-0 z-[100] flex flex-col bg-[oklch(0.18_0.02_70)]">

      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 text-foreground">

        <button

          type='button'

          onClick={handleCloseReader}

          disabled={is_closing}

          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"

          aria-label='Fechar leitor'

        >

          <X className="h-4 w-4" />

        </button>

        <h2 className="font-display text-[15px] text-white/85 truncate max-w-[40%] text-center">

          {book_title}

        </h2>

        <div className="flex items-center gap-2">

          <div className="inline-flex items-center gap-1 font-mono text-[12px] text-white/55">

            {is_ready ? (

              <>

                <input

                  type='text'

                  inputMode='numeric'

                  pattern='[0-9]*'

                  value={page_input_value}

                  onFocus={(event_data) => { setIsEditingPage(true); event_data.currentTarget.select() }}

                  onChange={(event_data) => setPageInputValue(event_data.target.value.replace(/[^0-9]/g, '').slice(0, 6))}

                  onBlur={handlePageInputCommit}

                  onKeyDown={(event_data) => {

                    if (event_data.key === 'Enter') {

                      event_data.currentTarget.blur()

                    }
                    else if (event_data.key === 'Escape') {

                      setPageInputValue(String(current_page))

                      setIsEditingPage(false)

                      event_data.currentTarget.blur()

                    }

                  }}

                  className="w-10 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-center text-[12px] text-white/85 outline-none focus:border-white/30"

                  aria-label='Pular para página'

                />

                <span>/ {total_pages}</span>

              </>

            ) : (

              <span>...</span>

            )}

            {page_limit ? <span className="ml-2 text-amber-300/80">amostra</span> : null}

          </div>

          <div className="ml-2 inline-flex items-center rounded-full bg-white/[0.06] p-1">

            <button

              type='button'

              onClick={() => setZoomIndex((previous_value) => Math.max(0, previous_value - 1))}

              disabled={!can_zoom_out}

              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/[0.10] disabled:cursor-not-allowed disabled:opacity-30"

              aria-label='Diminuir zoom'

            >

              <ZoomOut className="h-3.5 w-3.5" />

            </button>

            <span className="px-2 font-mono text-[11px] text-white/65">{Math.round(zoom_value * 100)}%</span>

            <button

              type='button'

              onClick={() => setZoomIndex((previous_value) => Math.min(ZOOM_STEPS.length - 1, previous_value + 1))}

              disabled={!can_zoom_in}

              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/[0.10] disabled:cursor-not-allowed disabled:opacity-30"

              aria-label='Aumentar zoom'

            >

              <ZoomIn className="h-3.5 w-3.5" />

            </button>

          </div>

          <div className="ml-1 inline-flex items-center rounded-full bg-white/[0.06] p-1">

            <button

              type='button'

              onClick={() => setViewMode('flip')}

              className={['inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors', view_mode === 'flip' ? 'bg-white/[0.16] text-white' : 'text-white/65 hover:bg-white/[0.10]'].join(' ')}

              aria-label='Duas páginas com efeito'

              title='Duas páginas com efeito'

            >

              <BookOpenText className="h-3.5 w-3.5" />

            </button>

            <button

              type='button'

              onClick={() => setViewMode('scroll')}

              className={['inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors', view_mode === 'scroll' ? 'bg-white/[0.16] text-white' : 'text-white/65 hover:bg-white/[0.10]'].join(' ')}

              aria-label='Rolagem contínua'

              title='Rolagem contínua'

            >

              <ScrollText className="h-3.5 w-3.5" />

            </button>

          </div>

          {can_track ? (

            <button

              type='button'

              onClick={() => setIsPanelOpen((previous_value) => !previous_value)}

              className="ml-1 relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/[0.06] px-3 text-[12px] text-white/85 transition-colors hover:bg-white/[0.12]"

              aria-label='Abrir anotações'

            >

              <StickyNote className="h-3.5 w-3.5" />

              {annotations.length > 0 ? annotations.length : 'Anotações'}

            </button>

          ) : null}

        </div>

      </div>

      <div className="relative flex flex-1 overflow-hidden">

        <div className="flex flex-1 items-start justify-center overflow-hidden">

          <Document

            file={pdf_url}

            onLoadSuccess={handleDocumentLoad}

            loading={<p className="m-auto text-center text-sm text-white/60">Carregando livro...</p>}

            error={<p className="m-auto text-center text-sm text-red-300">Não foi possível abrir o PDF.</p>}

            className="flex h-full w-full"

          >

            {is_ready && total_pages > 0 && is_progress_loaded && view_mode === 'scroll' ? (

              <div ref={scroll_container_ref} className="h-full w-full overflow-y-auto px-4 py-6">

                <div className="mx-auto flex flex-col items-center gap-6">

                  {visible_pages.map((page_number) => (

                    <div

                      key={page_number}

                      ref={setPageRef(page_number)}

                      data-page-number={page_number}

                      style={{ width: scroll_page_width }}

                    >

                      <Page

                        pageNumber={page_number}

                        width={scroll_page_width}

                        renderAnnotationLayer={false}

                        renderTextLayer={false}

                        loading=''

                      />

                    </div>

                  ))}

                </div>

              </div>

            ) : null}

            {is_ready && total_pages > 0 && is_progress_loaded && view_mode === 'flip' ? (

              <div className="flex h-full w-full items-center justify-center px-4 py-6">

                <HTMLFlipBook

                  key='flip-book'

                  ref={flip_book_ref}

                  width={flip_page_size.width}

                  height={flip_page_size.height}

                  size='fixed'

                  minWidth={200}

                  maxWidth={2400}

                  minHeight={300}

                  maxHeight={3200}

                  showCover={false}

                  mobileScrollSupport={false}

                  onFlip={onFlip}

                  onInit={onInit}

                  className='pdf-flip-book'

                  style={{}}

                  startPage={start_page_index}

                  drawShadow={true}

                  flippingTime={600}

                  usePortrait={false}

                  startZIndex={0}

                  autoSize={false}

                  maxShadowOpacity={0.35}

                  showPageCorners={false}

                  disableFlipByClick={true}

                  useMouseEvents={false}

                  swipeDistance={9999}

                  clickEventForward={false}

                >

                  {visible_pages.map((page_number) => (

                    <div

                      key={page_number}

                      ref={setPageRef(page_number)}

                      data-page-number={page_number}

                      className="flex h-full w-full items-start justify-center overflow-hidden"

                    >

                      <Page

                        pageNumber={page_number}

                        height={flip_page_size.height}

                        renderAnnotationLayer={false}

                        renderTextLayer={false}

                        loading=''

                      />

                    </div>

                  ))}

                </HTMLFlipBook>

              </div>

            ) : null}

          </Document>

        </div>

        {is_panel_open && can_track ? (

          <aside className="absolute right-0 top-0 z-20 flex h-full w-[340px] flex-col border-l border-white/10 bg-[oklch(0.20_0.022_70)]">

            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">

              <p className="text-[11px] uppercase tracking-[0.22em] text-white/55">Anotações</p>

              <button

                type='button'

                onClick={() => setIsPanelOpen(false)}

                className="cursor-pointer text-white/60 hover:text-white"

                aria-label='Fechar painel'

              >

                <X className="h-4 w-4" />

              </button>

            </div>

            <div className="border-b border-white/10 px-4 py-3">

              {is_form_open ? (

                <div className="flex flex-col gap-2">

                  <div className="flex items-center gap-2">

                    <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/55">

                      Página

                      <input

                        type='text'

                        inputMode='numeric'

                        pattern='[0-9]*'

                        value={form_page}

                        onChange={(event_data) => setFormPage(event_data.target.value.replace(/[^0-9]/g, '').slice(0, 6))}

                        className="w-16 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[12px] text-white/85 outline-none focus:border-white/30"

                      />

                    </label>

                    <span className="text-[11px] text-white/40">de {total_pages || '—'}</span>

                  </div>

                  <textarea

                    value={form_text}

                    onChange={(event_data) => setFormText(event_data.target.value)}

                    autoFocus

                    placeholder='Sua anotação...'

                    rows={4}

                    className="w-full resize-none rounded-md border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[12px] text-white/85 outline-none placeholder:text-white/35 focus:border-white/30"

                  />

                  <div className="flex items-center gap-1.5">

                    {COLOR_OPTIONS.map((entry) => (

                      <button

                        key={entry.id}

                        type='button'

                        onClick={() => setFormColor(entry.id)}

                        className={['h-5 w-5 cursor-pointer rounded-full border transition-transform', form_color === entry.id ? 'border-white scale-110' : 'border-white/20'].join(' ')}

                        style={{ background: entry.dot }}

                        aria-label={`Cor ${entry.id}`}

                      />

                    ))}

                  </div>

                  <div className="flex items-center justify-end gap-2">

                    <button

                      type='button'

                      onClick={() => setIsFormOpen(false)}

                      disabled={is_saving_form}

                      className="cursor-pointer text-[12px] text-white/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"

                    >

                      Cancelar

                    </button>

                    <button

                      type='button'

                      onClick={handleSaveForm}

                      disabled={is_saving_form}

                      className="inline-flex items-center gap-1.5 rounded-full bg-white text-[12px] text-[oklch(0.22_0.025_70)] px-3 py-1.5 hover:opacity-90 enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"

                    >

                      <Save className="h-3 w-3" /> {is_saving_form ? 'Salvando...' : 'Salvar'}

                    </button>

                  </div>

                </div>

              ) : (

                <button

                  type='button'

                  onClick={handleOpenForm}

                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white/[0.06] py-2 text-[12px] text-white/85 transition-colors hover:bg-white/[0.12]"

                >

                  <Plus className="h-3.5 w-3.5" /> Nova anotação

                </button>

              )}

            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3">

              {annotations.length === 0 ? (

                <p className="text-[12px] leading-[1.6] text-white/55">

                  Nenhuma anotação ainda. Adicione a primeira pelo botão acima.

                </p>

              ) : (

                <ul className="flex flex-col gap-3">

                  {annotations.map((entry) => {

                    const is_deleting_this = deleting_ids.has(entry.id)

                    return (

                      <li

                        key={entry.id}

                        aria-busy={is_deleting_this}

                        className={['rounded-2xl border border-white/8 bg-white/[0.03] p-3 transition-opacity', is_deleting_this ? 'pointer-events-none opacity-40' : ''].join(' ')}

                      >

                        <div className="flex items-center justify-between gap-2">

                          <button

                            type='button'

                            onClick={() => goToPage(entry.page_number)}

                            disabled={is_deleting_this}

                            className="cursor-pointer text-[10px] uppercase tracking-[0.22em] text-white/55 hover:text-white disabled:cursor-not-allowed"

                          >

                            pág. {entry.page_number}

                          </button>

                          <div className="flex items-center gap-1.5">

                            {COLOR_OPTIONS.map((color_option) => (

                              <button

                                key={color_option.id}

                                type='button'

                                onClick={() => handleAnnotationColorChange(entry.id, color_option.id)}

                                disabled={is_deleting_this}

                                className={['h-3 w-3 cursor-pointer rounded-full border disabled:cursor-not-allowed', entry.color === color_option.id ? 'border-white' : 'border-white/15'].join(' ')}

                                style={{ background: color_option.dot }}

                                aria-label={`Cor ${color_option.id}`}

                              />

                            ))}

                            <button

                              type='button'

                              onClick={() => handleAnnotationDelete(entry.id)}

                              disabled={is_deleting_this}

                              className="ml-2 cursor-pointer text-white/45 hover:text-red-300 disabled:cursor-not-allowed"

                              aria-label='Excluir anotação'

                            >

                              <Trash2 className="h-3.5 w-3.5" />

                            </button>

                          </div>

                        </div>

                        <p

                          className="mt-2 whitespace-pre-wrap rounded-md px-2 py-1.5 text-[12px] leading-[1.5] text-foreground/85"

                          style={{ background: colorTone(entry.color) }}

                        >

                          {entry.highlight_text}

                        </p>

                      </li>

                    )

                  })}

                </ul>

              )}

            </div>

          </aside>

        ) : null}

      </div>

      {is_closing ? (

        <div className="absolute inset-0 z-[200] flex flex-col items-center justify-center gap-3 bg-[oklch(0.18_0.02_70)]/95 backdrop-blur">

          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />

          <p className="font-sans text-[14px] font-medium text-white/85">Salvando progresso...</p>

        </div>

      ) : null}

      <div className="flex items-center justify-center gap-3 border-t border-white/10 px-5 py-4">

        <button

          type='button'

          onClick={handlePrev}

          disabled={current_page <= 1}

          className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-4 py-2 text-[13px] text-white/85 transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-30 enabled:cursor-pointer"

        >

          <ChevronLeft className="h-4 w-4" /> Anterior

        </button>

        <button

          type='button'

          onClick={handleNext}

          disabled={current_page >= total_pages}

          className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-4 py-2 text-[13px] text-white/85 transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-30 enabled:cursor-pointer"

        >

          Próxima <ChevronRight className="h-4 w-4" />

        </button>

      </div>

    </div>

  )

}

export default PdfFlipReader
