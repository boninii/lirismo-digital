'use client'

import React, { useState, useEffect } from 'react'

import { User, Mail, Phone, MapPin, Camera, Moon, Sun, PenTool, Send, BookOpen, Users, CheckCircle, XCircle, Clock, Search, ChevronLeft, ChevronRight, FileText, Sparkles } from 'lucide-react'

import { useRouter, useSearchParams } from 'next/navigation'

import { useAuth } from '../../contexts/auth_context'

import { useTheme } from '../../contexts/theme_context'

import { fetchAllCategories } from '../../services/category_service'

import { fetchAllBooksAdmin, setFeaturedBook as setFeaturedBookApi, clearFeaturedBook as clearFeaturedBookApi } from '../../services/book_service'

import { uploadFile as uploadFileService } from '../../services/upload_service'

import { maskPhoneBr } from '../../lib/masks'

import { Button } from '../../components/ui/button'

import { Input } from '../../components/ui/input'

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs'

import { Badge } from '../../components/ui/badge'

import { Separator } from '../../components/ui/separator'

import { Switch } from '../../components/ui/switch'

import { toast } from 'sonner'

const ITEMS_PER_PAGE = 5

const Profile: React.FC = () => {

  const { user, updateProfile, is_authenticated, is_loading, author_requests, submitAuthorRequest, book_submissions, submitBook, updateAuthorRequest, updateBookSubmission, all_users, toggleUserActive } = useAuth() as any

  const { is_dark, toggleTheme } = useTheme() as any

  const router = useRouter()

  const search_params = useSearchParams()

  const [active_tab, setActiveTab] = useState<string>('profile')

  const [author_welcome_dismissed, setAuthorWelcomeDismissed] = useState(false)

  const [name, setName] = useState('')

  const [email, setEmail] = useState('')

  const [phone, setPhone] = useState('')

  const [address, setAddress] = useState('')

  const [avatar_url, setAvatarUrl] = useState('')

  const [avatar_file, setAvatarFile] = useState<File | null>(null)

  const [author_reason, setAuthorReason] = useState('')

  const [book_title, setBookTitle] = useState('')

  const [book_synopsis, setBookSynopsis] = useState('')

  const [book_category_id, setBookCategoryId] = useState('')

  const [book_price, setBookPrice] = useState('')

  const [book_cover, setBookCover] = useState('')

  const [book_cover_file, setBookCoverFile] = useState<File | null>(null)

  const [book_pdf, setBookPdf] = useState<File | null>(null)

  const [book_pages, setBookPages] = useState('')

  const [book_publisher, setBookPublisher] = useState('')

  const [book_language, setBookLanguage] = useState('')

  const [book_year, setBookYear] = useState('')

  const [catalog_books, setCatalogBooks] = useState<any[]>([])

  const [categories_list, setCategoriesList] = useState<any[]>([])

  const [books_search, setBooksSearch] = useState('')

  const [books_page, setBooksPage] = useState(1)

  const [users_search, setUsersSearch] = useState('')

  const [users_page, setUsersPage] = useState(1)

  const [requests_filter, setRequestsFilter] = useState<'all' | 'pending'>('pending')

  const [submissions_filter, setSubmissionsFilter] = useState<'all' | 'pending'>('pending')

  const [toggling_users, setTogglingUsers] = useState<string[]>([])

  useEffect(() => {

    if (user) {

      setName(user.nome || '')

      setEmail(user.email || '')

      setPhone(user.telefone ? maskPhoneBr(user.telefone) : '')

      setAddress(user.endereco || '')

      setAvatarUrl(user.avatar || '')

      const is_dismissed = localStorage.getItem(`welcome_author_${user.id}`)

      if (is_dismissed === 'true') {

        setAuthorWelcomeDismissed(true)

      }

    }

  }, [user])

  useEffect(() => {

    if (!is_loading && !is_authenticated) {

      router.push('/login')

    }

  }, [is_authenticated, is_loading, router])

  useEffect(() => {

    const fetchData = async () => {

      const stored_token = typeof window !== 'undefined' ? localStorage.getItem('livraria_token') : null

      if (!stored_token) {

        return

      }

      try {

        const categories_response = await fetchAllCategories()

        setCategoriesList(categories_response)

        if (user?.role === 'ADMIN') {

          const books_response = await fetchAllBooksAdmin()

          setCatalogBooks(books_response)

        }

      } catch (error_info: any) {

        if (error_info?.response?.status === 401) {

          return

        }

        console.error('Erro ao buscar dados:', error_info)

      }

    }

    if (!is_loading && user && is_authenticated) {

      fetchData()

    }

  }, [user, is_loading, is_authenticated])

  const uploadFile = async (file_to_upload: File) => {

    const form_data = new FormData()

    form_data.append('file', file_to_upload)

    const upload_response = await uploadFileService(form_data)

    return upload_response.file_url

  }

  const user_request = author_requests?.find((r: any) => r.usuario_id === user?.id)

  const is_author = user?.role === 'AUTHOR' || user?.role === 'ADMIN'

  const is_admin = user?.role === 'ADMIN'

  const is_author_approved = user_request?.status === 'APROVADA' || user_request?.status === 'APROVADO'

  const show_author_tab = !is_author && !(is_author_approved && author_welcome_dismissed)

  const show_submit_tab = is_author || (is_author_approved && author_welcome_dismissed)

  useEffect(() => {

    const requested_tab = search_params?.get('tab')

    if (!requested_tab || !user) {

      return

    }

    const valid_tabs = new Set<string>(['profile'])

    if (show_author_tab) {

      valid_tabs.add('author')

    }

    if (show_submit_tab) {

      valid_tabs.add('submit_book')

    }

    if (is_admin) {

      valid_tabs.add('admin_users')

      valid_tabs.add('admin_books')

      valid_tabs.add('admin_requests')

      valid_tabs.add('admin_submissions')

    }

    if (valid_tabs.has(requested_tab)) {

      setActiveTab(requested_tab)

    }
    else if (requested_tab === 'author' && show_submit_tab) {

      setActiveTab('submit_book')

    }

  }, [search_params, show_author_tab, show_submit_tab, is_admin, user])

  if (is_loading) {

    return (

      <div className="min-h-screen py-20">

        <div className="lirismo-container">

          <div className="flex flex-col gap-3">

            <span className="block h-3 w-24 animate-pulse rounded-md bg-secondary/60" />

            <span className="block h-10 w-1/2 animate-pulse rounded-md bg-secondary/70" />

            <span className="block h-3 w-1/3 animate-pulse rounded-md bg-secondary/50" />

          </div>

          <div className="mt-12 flex gap-2">

            {[1, 2, 3].map((skeleton_idx) => (

              <span key={skeleton_idx} className="block h-9 w-24 animate-pulse rounded-full bg-secondary/60" />

            ))}

          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">

            {[1, 2, 3].map((skeleton_idx) => (

              <div key={skeleton_idx} className="rounded-3xl border border-border bg-card/60 p-6">

                <span className="mb-4 block h-3 w-24 animate-pulse rounded-md bg-secondary/60" />

                <span className="block h-32 animate-pulse rounded-md bg-secondary/40" />

              </div>

            ))}

          </div>

        </div>

      </div>

    )

  }

  if (!is_authenticated || !user) {

    return null

  }

  const saveProfile = async () => {

    try {

      let final_avatar_url = avatar_url

      if (avatar_file) {

        toast.info('Fazendo upload da foto...')

        final_avatar_url = await uploadFile(avatar_file)

        setAvatarUrl(final_avatar_url)

      }

      await updateProfile({ name, email, phone, address, avatar_url: final_avatar_url })

      toast.success('Perfil atualizado!', { description: 'Suas informações foram salvas.' })

    } catch (error_info) {

      console.error(error_info)

      toast.error('Erro ao salvar', { description: 'Não foi possível atualizar o perfil.' })

    }

  }

  const handleAuthorRequest = async () => {

    if (!author_reason.trim()) {

      return

    }

    await submitAuthorRequest(author_reason)

    setAuthorReason('')

    toast.success('Solicitação enviada!', { description: 'Aguarde a aprovação da administração.' })

  }

  const handleBookSubmit = async () => {

    if (!book_title.trim() || !book_synopsis.trim() || !book_category_id.trim() || !book_pdf || !book_cover_file) {

      toast.error('Preencha todos os campos e anexe os arquivos (Capa e PDF)')

      return

    }

    try {

      toast.info('Fazendo upload dos arquivos, aguarde...')

      const cover_url = await uploadFile(book_cover_file)

      const pdf_url = await uploadFile(book_pdf)

      await submitBook({

        title: book_title,

        synopsis: book_synopsis,

        category_id: book_category_id,

        cover: cover_url,

        pdf_content: pdf_url,

        price: parseFloat(book_price) || 0,

        pages: parseInt(book_pages) || 0,

        publisher: book_publisher,

        language: book_language,

        year: parseInt(book_year) || 0

      })

      setBookTitle('')

      setBookSynopsis('')

      setBookCategoryId('')

      setBookPrice('')

      setBookCoverFile(null)

      setBookPdf(null)

      setBookPages('')

      setBookPublisher('')

      setBookLanguage('')

      setBookYear('')

      toast.success('Livro enviado!', { description: 'Seu livro foi enviado para aprovação.' })

    }
    catch (error_info) {

      console.error(error_info)

      toast.error('Erro no upload', { description: 'Ocorreu um erro ao enviar os arquivos.' })

    }

  }

  const handleToggleUser = async (user_id: string) => {

    setTogglingUsers((prev) => [...prev, user_id])

    await toggleUserActive(user_id)

    setTogglingUsers((prev) => prev.filter((id) => id !== user_id))

  }

  const handleUpdateSubmissionStatus = async (submission_data: any, status_text: string) => {

    await updateBookSubmission(submission_data.id, status_text)

    if (status_text === 'APROVADO') {

      setCatalogBooks((prev_books) => [...prev_books, { ...submission_data, status: status_text }])

    }

  }

  const handleToggleFeatured = async (book_record: any) => {

    try {

      if (book_record.livro_do_mes) {

        await clearFeaturedBookApi()

        setCatalogBooks((previous_list) => previous_list.map((entry: any) => ({ ...entry, livro_do_mes: false })))

        toast.success('Livro do mês removido.')

      }
      else {

        await setFeaturedBookApi(book_record.id)

        setCatalogBooks((previous_list) => previous_list.map((entry: any) => ({ ...entry, livro_do_mes: entry.id === book_record.id })))

        toast.success(`"${book_record.titulo}" virou livro do mês.`)

      }

    }
    catch (error_info: any) {

      console.error(error_info)

      toast.error(error_info?.response?.data?.error || 'Não foi possível atualizar.')

    }

  }

  const filtered_books = catalog_books.filter((b: any) =>

    b.titulo.toLowerCase().includes(books_search.toLowerCase())

  )

  const books_total_pages = Math.ceil(filtered_books.length / ITEMS_PER_PAGE)

  const paginated_books = filtered_books.slice((books_page - 1) * ITEMS_PER_PAGE, books_page * ITEMS_PER_PAGE)

  const filtered_users = (all_users || []).filter((u: any) =>

    u.nome.toLowerCase().includes(users_search.toLowerCase()) || u.email.toLowerCase().includes(users_search.toLowerCase())

  )

  const users_total_pages = Math.ceil(filtered_users.length / ITEMS_PER_PAGE)

  const paginated_users = filtered_users.slice((users_page - 1) * ITEMS_PER_PAGE, users_page * ITEMS_PER_PAGE)

  const filtered_requests = (author_requests || []).filter((r: any) => requests_filter === 'all' || r.status === 'PENDENTE')

  const filtered_submissions = (book_submissions || []).filter((r: any) => submissions_filter === 'all' || r.status === 'PENDENTE')

  const pending_requests_count = (author_requests || []).filter((r: any) => r.status === 'PENDENTE').length

  const pending_submissions_count = (book_submissions || []).filter((s: any) => s.status === 'PENDENTE').length

  const statusBadge = (status: string) => {

    const map: Record<string, string> = {

      PENDENTE: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400',

      APROVADO: 'bg-green-500/15 text-green-700 dark:text-green-400',

      APROVADA: 'bg-green-500/15 text-green-700 dark:text-green-400',

      REJEITADO: 'bg-red-500/15 text-red-700 dark:text-red-400',

      REJEITADA: 'bg-red-500/15 text-red-700 dark:text-red-400',

    }

    const labels: Record<string, string> = { PENDENTE: 'Pendente', APROVADO: 'Aprovado', APROVADA: 'Aprovada', REJEITADO: 'Rejeitado', REJEITADA: 'Rejeitada' }

    return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${map[status] || map.PENDENTE}`}>{labels[status] || 'Desconhecido'}</span>

  }

  const renderCounter = (count: number) => {

    if (count === 0) {

      return null

    }

    const display_count = count > 9 ? '9+' : count

    return (

      <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500/15 text-[10px] font-bold text-red-700 dark:text-red-400">

        {display_count}

      </span>

    )

  }

  return (

    <div className="min-h-screen py-20">

      <div className="lirismo-container">

        <header className="animate-fade-rise mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

              Sua conta

            </p>

            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-foreground">

              {user?.nome ? <>Olá, <span className="font-display-italic text-primary">{user.nome.split(' ')[0]}</span></> : 'Minha conta'}

            </h1>

          </div>

          <p className="max-w-sm text-[13px] leading-[1.65] text-muted-foreground">

            Ajuste seus dados, gerencie suas publicações e (se for admin) acompanhe a curadoria.

          </p>

        </header>

        <Tabs value={active_tab} onValueChange={setActiveTab} className="space-y-6">

          <TabsList className="bg-secondary/50 p-1 overflow-x-auto flex-nowrap w-full justify-start md:justify-center">

            <TabsTrigger value='profile' className="gap-2 shrink-0"><User className="h-4 w-4" /> Perfil</TabsTrigger>

            {show_author_tab && <TabsTrigger value='author' className="gap-2 shrink-0"><PenTool className="h-4 w-4" /> Ser autor</TabsTrigger>}

            {show_submit_tab && <TabsTrigger value='submit_book' className="gap-2 shrink-0"><Send className="h-4 w-4" /> Enviar livro</TabsTrigger>}

            {is_admin && (

              <>

                <TabsTrigger value='admin_users' className="gap-2 shrink-0">

                  <Users className="h-4 w-4" /> Usuários

                </TabsTrigger>

                <TabsTrigger value='admin_books' className="gap-2 shrink-0">

                  <BookOpen className="h-4 w-4" /> Livros

                </TabsTrigger>

                <TabsTrigger value='admin_requests' className="gap-2 shrink-0 flex items-center">

                  <PenTool className="h-4 w-4" /> Solicitações {renderCounter(pending_requests_count)}

                </TabsTrigger>

                <TabsTrigger value='admin_submissions' className="gap-2 shrink-0 flex items-center">

                  <CheckCircle className="h-4 w-4" /> Aprovações {renderCounter(pending_submissions_count)}

                </TabsTrigger>

              </>

            )}

          </TabsList>

          <TabsContent value='profile'>

            <Card className="border-border">

              <CardHeader>

                <CardTitle className="text-xl">Informações Pessoais</CardTitle>

              </CardHeader>

              <CardContent className="space-y-6">

                <div className="flex items-center gap-4">

                  <label

                    htmlFor='avatar_upload'

                    className="group relative grid h-20 w-20 cursor-pointer place-items-center overflow-hidden rounded-full bg-secondary border border-border/60 transition-colors hover:border-primary/50"

                  >

                    {avatar_file ? (

                      <img src={URL.createObjectURL(avatar_file)} alt='Avatar' className="h-full w-full object-cover" />

                    ) : avatar_url ? (

                      <img src={avatar_url} alt='Avatar' className="h-full w-full object-cover" />

                    ) : (

                      <User className="h-8 w-8 text-muted-foreground" />

                    )}

                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-foreground/45 opacity-0 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] group-hover:opacity-100">

                      <Camera className="h-5 w-5 text-background" />

                    </div>

                    <input

                      id='avatar_upload'

                      type='file'

                      accept='image/*'

                      onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}

                      className="sr-only"

                    />

                  </label>

                  <div className="flex-1">

                    <p className="text-sm font-medium text-foreground">Foto do perfil</p>

                    <p className="text-xs text-muted-foreground">Clique na imagem para trocar.</p>

                  </div>

                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>

                    <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Nome</label>

                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder='Seu nome' className="mt-1" />

                  </div>

                  <div>

                    <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> E-mail</label>

                    <Input value={email} onChange={(e) => setEmail(e.target.value)} type='email' placeholder='Seu e-mail' disabled className="mt-1 cursor-not-allowed" />

                  </div>

                  <div>

                    <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Telefone</label>

                    <Input value={phone} onChange={(e) => setPhone(maskPhoneBr(e.target.value))} placeholder='(00) 00000-0000' inputMode='numeric' className="mt-1" />

                  </div>

                  <div>

                    <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Endereço</label>

                    <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder='Rua, número, cidade' className="mt-1" />

                  </div>

                </div>

                <div className="flex items-center justify-between rounded-lg border border-border p-4">

                  <div className="flex items-center gap-3">

                    {is_dark ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5 text-primary" />}

                    <div>

                      <p className="text-sm font-medium text-foreground">{is_dark ? 'Tema Escuro' : 'Tema Claro'}</p>

                      <p className="text-xs text-muted-foreground">Ativar modo {is_dark ? 'claro' : 'escuro'}</p>

                    </div>

                  </div>

                  <Switch checked={is_dark} onCheckedChange={toggleTheme} />

                </div>

                <div className="flex items-center gap-2">

                  <Badge variant='outline' className="capitalize">{user?.role}</Badge>

                </div>

                <Button onClick={saveProfile} className="w-full sm:w-auto">Salvar Alterações</Button>

              </CardContent>

            </Card>

          </TabsContent>

          {show_author_tab && (

            <TabsContent value='author'>

              <Card className="border-border">

                <CardHeader>

                  <CardTitle className="text-xl flex items-center gap-2"><PenTool className="h-5 w-5" /> Solicitar Direito de Autor</CardTitle>

                </CardHeader>

                <CardContent className="space-y-4">

                  {user_request ? (

                    is_author_approved ? (

                      <div className="rounded-lg border border-border p-6 text-center space-y-2">

                        <CheckCircle className="h-8 w-8 mx-auto text-primary" />

                        <h3 className="text-lg font-bold text-foreground">Parabéns! Você agora é um Autor.</h3>

                        <p className="text-sm text-muted-foreground">Sua solicitação foi aprovada. A partir de agora, você pode enviar suas próprias obras para a nossa livraria.</p>

                        <Button
                          onClick={() => {
                            setAuthorWelcomeDismissed(true)
                            localStorage.setItem(`welcome_author_${user.id}`, 'true')
                            setActiveTab('submit_book')
                          }}
                          className="mt-4"
                        >

                          Começar a Publicar

                        </Button>

                      </div>

                    ) : (

                      <div className="rounded-lg border border-border p-6 text-center space-y-2">

                        <Clock className="h-8 w-8 mx-auto text-muted-foreground" />

                        <p className="text-foreground font-medium">Sua solicitação foi enviada</p>

                        <p className="text-sm text-muted-foreground">Status: {statusBadge(user_request.status)}</p>

                        {(user_request.status === 'REJEITADA' || user_request.status === 'REJEITADO') && (

                          <p className="text-sm text-destructive mt-2">Sua solicitação foi negada. Continue interagindo com a plataforma e tente novamente no futuro.</p>

                        )}

                      </div>

                    )

                  ) : (

                    <>

                      <p className="text-sm text-muted-foreground">Explique por que você gostaria de se tornar um autor na plataforma.</p>

                      <textarea
                        value={author_reason}
                        onChange={(e) => setAuthorReason(e.target.value)}
                        placeholder='Conte-nos sobre sua experiência como escritor...'
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[120px] resize-none"
                      />

                      <Button onClick={handleAuthorRequest} disabled={!author_reason.trim()}>

                        <Send className="h-4 w-4 mr-2" /> Enviar Solicitação

                      </Button>

                    </>

                  )}

                </CardContent>

              </Card>

            </TabsContent>

          )}

          {show_submit_tab && (

            <TabsContent value='submit_book'>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">

                <aside className="lg:col-span-4">

                  <div className="sticky top-24 flex flex-col gap-5">

                    <div>

                      <p className="flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.32em] text-foreground">

                        <span className="h-px w-6 bg-primary/70" /> Capa do livro

                      </p>

                      <label

                        htmlFor='book_cover_upload'

                        className="group relative mt-3 grid aspect-[3/4] w-full cursor-pointer place-items-center overflow-hidden rounded-2xl bg-secondary/40 transition-colors hover:bg-secondary/55"

                      >

                        {book_cover_file ? (

                          <img src={URL.createObjectURL(book_cover_file)} alt='Prévia da capa' className="h-full w-full object-cover" />

                        ) : (

                          <div className="flex flex-col items-center gap-2 px-6 text-center">

                            <Camera className="h-6 w-6 text-muted-foreground" />

                            <span className="text-[13px] text-foreground/85">Clique para enviar a capa</span>

                            <span className="text-[11px] text-muted-foreground">JPG, PNG ou WEBP · proporção 3:4</span>

                          </div>

                        )}

                        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-foreground/80 opacity-0 backdrop-blur transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] group-hover:opacity-100">

                          <Camera className="h-3 w-3" /> Trocar capa

                        </div>

                        <input

                          id='book_cover_upload'

                          type='file'

                          accept='image/*'

                          onChange={(e) => setBookCoverFile(e.target.files?.[0] || null)}

                          className="sr-only"

                        />

                      </label>

                    </div>

                    <div>

                      <p className="flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.32em] text-foreground">

                        <span className="h-px w-6 bg-primary/70" /> Arquivo PDF

                      </p>

                      <label

                        htmlFor='book_pdf_upload'

                        className="group mt-3 flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-secondary/40 p-4 transition-colors hover:bg-secondary/55"

                      >

                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-card text-foreground/70">

                          <FileText className="h-4 w-4" />

                        </span>

                        <div className="min-w-0 flex-1">

                          {book_pdf ? (

                            <>

                              <p className="truncate text-[13px] font-medium text-foreground">{book_pdf.name}</p>

                              <p className="text-[11px] text-muted-foreground">{(book_pdf.size / (1024 * 1024)).toFixed(2)} MB · clique para trocar</p>

                            </>

                          ) : (

                            <>

                              <p className="text-[13px] text-foreground/85">Selecionar PDF</p>

                              <p className="text-[11px] text-muted-foreground">Tamanho máximo 50 MB</p>

                            </>

                          )}

                        </div>

                        <input

                          id='book_pdf_upload'

                          type='file'

                          accept='.pdf'

                          onChange={(e) => setBookPdf(e.target.files?.[0] || null)}

                          className="sr-only"

                        />

                      </label>

                    </div>

                    <div className="rounded-2xl border border-dashed border-border/70 bg-card/40 p-4">

                      <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Como funciona</p>

                      <ul className="mt-3 flex flex-col gap-2 text-[12.5px] leading-[1.55] text-foreground/75">

                        <li>1. Preencha os dados ao lado.</li>

                        <li>2. Anexe a capa e o PDF final.</li>

                        <li>3. Nossa equipe revisa em até 5 dias úteis.</li>

                      </ul>

                    </div>

                  </div>

                </aside>

                <section className="lg:col-span-8 flex flex-col gap-10">

                  <div>

                    <p className="flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.32em] text-foreground">

                      <span className="h-px w-6 bg-primary/70" /> Identidade da obra

                    </p>

                    <h2 className="mt-2 font-display text-[26px] leading-[1.1] text-foreground">

                      Comece pelo <span className="font-display-italic text-primary">essencial</span>

                    </h2>

                    <div className="mt-5 flex flex-col gap-5">

                      <div className="flex flex-col gap-1.5">

                        <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Título</label>

                        <Input value={book_title} onChange={(e) => setBookTitle(e.target.value)} placeholder='O nome da sua obra' />

                      </div>

                      <div className="flex flex-col gap-1.5">

                        <div className="flex items-end justify-between">

                          <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Sinopse</label>

                          <span className="text-[11px] text-muted-foreground">{book_synopsis.length} / 250</span>

                        </div>

                        <textarea

                          maxLength={250}

                          value={book_synopsis}

                          onChange={(e) => setBookSynopsis(e.target.value)}

                          className="w-full rounded-lg border border-transparent bg-secondary/50 px-4 py-3 text-[14px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-[border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card min-h-[140px] resize-none"

                          placeholder='Uma breve descrição da história, do tom e do que o leitor pode esperar.'

                        />

                      </div>

                    </div>

                  </div>

                  <div>

                    <p className="flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.32em] text-foreground">

                      <span className="h-px w-6 bg-primary/70" /> Detalhes

                    </p>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">

                      <div className="flex flex-col gap-1.5">

                        <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Categoria</label>

                        <select

                          value={book_category_id}

                          onChange={(e) => setBookCategoryId(e.target.value)}

                          className="h-12 w-full cursor-pointer rounded-lg border border-transparent bg-secondary/50 px-4 text-[14px] text-foreground outline-none transition-[border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card"

                        >

                          <option value='' disabled>Selecione uma categoria</option>

                          {categories_list.map((c: any) => (

                            <option key={c.id} value={c.id}>{c.nome}</option>

                          ))}

                        </select>

                      </div>

                      <div className="flex flex-col gap-1.5">

                        <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Preço (R$)</label>

                        <Input type='number' inputMode='decimal' value={book_price} onChange={(e) => setBookPrice(e.target.value)} placeholder='29,90' />

                      </div>

                      <div className="flex flex-col gap-1.5">

                        <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Páginas</label>

                        <Input type='number' inputMode='numeric' value={book_pages} onChange={(e) => setBookPages(e.target.value)} placeholder='Ex: 208' />

                      </div>

                      <div className="flex flex-col gap-1.5">

                        <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Editora</label>

                        <Input value={book_publisher} onChange={(e) => setBookPublisher(e.target.value)} placeholder='Ex: HarperCollins (ou independente)' />

                      </div>

                      <div className="flex flex-col gap-1.5">

                        <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Idioma</label>

                        <Input value={book_language} onChange={(e) => setBookLanguage(e.target.value)} placeholder='Ex: Português' />

                      </div>

                      <div className="flex flex-col gap-1.5">

                        <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">Ano de publicação</label>

                        <Input type='number' inputMode='numeric' value={book_year} onChange={(e) => setBookYear(e.target.value)} placeholder='Ex: 2025' />

                      </div>

                    </div>

                  </div>

                  <div className="flex flex-col items-stretch gap-3 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">

                    <p className="text-[12px] text-muted-foreground">

                      Confira tudo antes de enviar. Após a aprovação, o livro vai para a vitrine pública.

                    </p>

                    <button

                      type='button'

                      onClick={handleBookSubmit}

                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground px-5 text-[13px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90"

                    >

                      <Send className="h-4 w-4" /> Enviar para aprovação

                    </button>

                  </div>

                  {book_submissions.filter((s: any) => s.autor_id === user.id).length > 0 && (

                    <div className="border-t border-border/60 pt-8">

                      <div className="mb-5 flex items-end justify-between">

                        <div>

                          <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">Meus envios</p>

                          <h3 className="mt-2 font-display text-[22px] leading-[1.15] text-foreground">

                            Histórico de submissões

                          </h3>

                        </div>

                        <span className="text-[12px] text-muted-foreground">

                          {book_submissions.filter((s: any) => s.autor_id === user.id).length} {book_submissions.filter((s: any) => s.autor_id === user.id).length === 1 ? 'envio' : 'envios'}

                        </span>

                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                        {book_submissions.filter((s: any) => s.autor_id === user.id).map((s: any) => (

                          <article key={s.id} className="flex items-center gap-3 rounded-2xl bg-secondary/40 p-3">

                            {s.capa ? (

                              <img src={s.capa} alt={s.titulo} className="h-16 w-12 shrink-0 rounded-md object-cover" />

                            ) : (

                              <div className="grid h-16 w-12 shrink-0 place-items-center rounded-md bg-card font-display text-base text-muted-foreground/70">

                                {s.titulo?.charAt(0) || '?'}

                              </div>

                            )}

                            <div className="min-w-0 flex-1">

                              <p className="truncate font-display text-[15px] leading-tight text-foreground">{s.titulo}</p>

                              <p className="truncate text-[12px] text-muted-foreground">{s.categoria?.nome || '—'}</p>

                              <div className="mt-1.5">{statusBadge(s.status)}</div>

                            </div>

                          </article>

                        ))}

                      </div>

                    </div>

                  )}

                </section>

              </div>

            </TabsContent>

          )}

          {is_admin && (

            <>

              <TabsContent value="admin_requests">

                <Card className="border-border">

                  <CardHeader className="pb-3">

                    <div className="flex items-center justify-between gap-4 flex-wrap">

                      <CardTitle className="text-lg">Solicitações de Autor</CardTitle>

                      <div className="flex gap-2">

                        <Button variant={requests_filter === 'pending' ? 'default' : 'outline'} size="sm" onClick={() => setRequestsFilter('pending')}>Pendentes</Button>

                        <Button variant={requests_filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setRequestsFilter('all')}>Todas</Button>

                      </div>

                    </div>

                  </CardHeader>

                  <CardContent>

                    {filtered_requests.length === 0 ? (

                      <p className="text-sm text-muted-foreground text-center py-8">Nenhuma solicitação pendente.</p>

                    ) : (

                      <div className="space-y-3">

                        {filtered_requests.map((r: any) => (

                          <div key={r.id} className="rounded-lg border border-border p-4 space-y-2">

                            <div className="flex items-center justify-between">

                              <div>

                                <p className="text-sm font-medium text-foreground">{r.user_name}</p>

                                <p className="text-xs text-muted-foreground">{r.user_email} · {r.created_at}</p>

                              </div>

                              {statusBadge(r.status)}

                            </div>

                            <p className="text-sm text-muted-foreground">{r.motivo}</p>

                            {r.status === 'PENDENTE' && (

                              <div className="flex gap-2">

                                <Button size="sm" onClick={() => updateAuthorRequest(r.id, 'APROVADA')} className="gap-1 cursor-pointer">

                                  <CheckCircle className="h-3.5 w-3.5" /> Aprovar

                                </Button>

                                <Button size="sm" variant="outline" onClick={() => updateAuthorRequest(r.id, 'REJEITADA')} className="gap-1 cursor-pointer">

                                  <XCircle className="h-3.5 w-3.5" /> Recusar

                                </Button>

                              </div>

                            )}

                          </div>

                        ))}

                      </div>

                    )}

                  </CardContent>

                </Card>

              </TabsContent>

              <TabsContent value="admin_users">

                <Card className="border-border">

                  <CardHeader className="pb-3">

                    <div className="flex items-center justify-between gap-4 flex-wrap">

                      <CardTitle className="text-lg">Usuários</CardTitle>

                      <div className="relative w-64">

                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                        <Input
                          value={users_search}
                          onChange={(e) => { setUsersSearch(e.target.value); setUsersPage(1); }}
                          placeholder='Pesquisar usuários...'
                          className="pl-9"
                        />

                      </div>

                    </div>

                  </CardHeader>

                  <CardContent>

                    <div className="space-y-2">

                      {paginated_users.length === 0 ? (

                        <p className="text-sm text-muted-foreground text-center py-8">Nenhum usuário encontrado.</p>

                      ) : (

                        paginated_users.map((u: any) => (

                          <div key={u.id} className="flex items-center justify-between rounded-lg border border-border p-3">

                            <div className="flex items-center gap-3">

                              <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center">

                                <User className="h-4 w-4 text-muted-foreground" />

                              </div>

                              <div>

                                <p className="text-sm font-medium text-foreground">{u.nome}</p>

                                <p className="text-xs text-muted-foreground">{u.email} · <span className="capitalize">{u.role}</span></p>

                              </div>

                            </div>

                            <div className="flex items-center gap-2">

                              <Badge variant={u.ativo ? 'default' : 'secondary'} className="text-xs">

                                {u.ativo ? 'Ativo' : 'Inativo'}

                              </Badge>

                              <Switch
                                checked={u.ativo}
                                disabled={toggling_users.includes(u.id)}
                                onCheckedChange={() => handleToggleUser(u.id)}
                              />

                            </div>

                          </div>

                        ))

                      )}
                    </div>

                    {users_total_pages > 1 && (

                      <div className="flex items-center justify-center gap-2 mt-4">

                        <Button variant="outline" size="sm" onClick={() => setUsersPage((p) => Math.max(1, p - 1))} disabled={users_page === 1}>

                          <ChevronLeft className="h-4 w-4" />

                        </Button>

                        <span className="text-sm text-muted-foreground">{users_page} / {users_total_pages}</span>

                        <Button variant="outline" size="sm" onClick={() => setUsersPage((p) => Math.min(users_total_pages, p + 1))} disabled={users_page === users_total_pages}>

                          <ChevronRight className="h-4 w-4" />

                        </Button>

                      </div>

                    )}

                  </CardContent>

                </Card>

              </TabsContent>

              <TabsContent value="admin_books">

                <Card className="border-border">

                  <CardHeader className="pb-3">

                    <div className="flex items-center justify-between gap-4 flex-wrap">

                      <CardTitle className="text-lg">Livros Cadastrados</CardTitle>

                      <div className="relative w-64">

                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                        <Input
                          value={books_search}
                          onChange={(e) => { setBooksSearch(e.target.value); setBooksPage(1); }}
                          placeholder='Pesquisar livros...'
                          className="pl-9"
                        />

                      </div>

                    </div>

                  </CardHeader>

                  <CardContent>

                    <div className="space-y-2">

                      {paginated_books.length === 0 ? (

                        <p className="text-sm text-muted-foreground text-center py-8">Nenhum livro encontrado.</p>

                      ) : (

                        paginated_books.map((b: any) => (

                          <div key={b.id} className="flex items-center gap-3 rounded-lg border border-border p-3">

                            {b.capa ? (

                              <img src={b.capa} alt={b.titulo} className="h-12 w-9 rounded object-cover" />

                            ) : (

                              <div className="grid h-12 w-9 place-items-center rounded bg-secondary font-display text-base text-muted-foreground/70">

                                {b.titulo?.charAt(0) || '?'}

                              </div>

                            )}

                            <div className="flex-1 min-w-0">

                              <p className="text-sm font-medium text-foreground truncate">{b.titulo}</p>

                              <p className="text-xs text-muted-foreground">{b.autor?.nome} · R$ {b.preco?.toFixed(2)}</p>

                            </div>

                            <div className="flex items-center gap-2">

                              {b.status === 'APROVADO' ? (

                                <button

                                  type='button'

                                  onClick={() => handleToggleFeatured(b)}

                                  title={b.livro_do_mes ? 'Remover destaque' : 'Marcar como livro do mês'}

                                  className={['inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors', b.livro_do_mes ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground hover:bg-secondary'].join(' ')}

                                  aria-label='Marcar como livro do mês'

                                >

                                  <Sparkles className="h-3.5 w-3.5" />

                                </button>

                              ) : null}

                              {statusBadge(b.status)}

                            </div>

                          </div>

                        ))

                      )}

                    </div>

                    {books_total_pages > 1 && (

                      <div className="flex items-center justify-center gap-2 mt-4">

                        <Button variant="outline" size="sm" onClick={() => setBooksPage((p) => Math.max(1, p - 1))} disabled={books_page === 1}>

                          <ChevronLeft className="h-4 w-4" />

                        </Button>

                        <span className="text-sm text-muted-foreground">{books_page} / {books_total_pages}</span>

                        <Button variant="outline" size="sm" onClick={() => setBooksPage((p) => Math.min(books_total_pages, p + 1))} disabled={books_page === books_total_pages}>

                          <ChevronRight className="h-4 w-4" />

                        </Button>

                      </div>

                    )}

                  </CardContent>

                </Card>

              </TabsContent>

              <TabsContent value="admin_submissions">

                <Card className="border-border">

                  <CardHeader className="pb-3">

                    <div className="flex items-center justify-between gap-4 flex-wrap">

                      <CardTitle className="text-lg">Livros para Aprovação</CardTitle>

                      <div className="flex gap-2">

                        <Button variant={submissions_filter === 'pending' ? 'default' : 'outline'} size="sm" onClick={() => setSubmissionsFilter('pending')}>Pendentes</Button>

                        <Button variant={submissions_filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setSubmissionsFilter('all')}>Todas</Button>

                      </div>

                    </div>

                  </CardHeader>

                  <CardContent>

                    {filtered_submissions.length === 0 ? (

                      <p className="text-sm text-muted-foreground text-center py-8">Nenhum envio pendente.</p>

                    ) : (

                      <div className="space-y-3">

                        {filtered_submissions.map((s: any) => (

                          <div key={s.id} className="rounded-lg border border-border p-4 space-y-3">

                            <div className="flex items-start gap-3">

                              {s.capa ? (

                                <img src={s.capa} alt={s.titulo} className="h-16 w-12 rounded object-cover" />

                              ) : (

                                <div className="grid h-16 w-12 place-items-center rounded bg-secondary font-display text-lg text-muted-foreground/70">

                                  {s.titulo?.charAt(0) || '?'}

                                </div>

                              )}

                              <div className="flex-1">

                                <div className="flex items-center justify-between">

                                  <p className="text-sm font-medium text-foreground">{s.titulo}</p>

                                  {statusBadge(s.status)}

                                </div>

                                <p className="text-xs text-muted-foreground">{s.autor?.nome} · R$ {s.preco?.toFixed(2)}</p>

                                <p className="text-xs text-muted-foreground mt-1">{s.sinopse?.substring(0, 120)}...</p>

                              </div>

                            </div>

                            {s.status === 'PENDENTE' && (

                              <div className="flex gap-2">

                                <Button size="sm" onClick={() => handleUpdateSubmissionStatus(s, 'APROVADO')} className="gap-1 cursor-pointer">

                                  <CheckCircle className="h-3.5 w-3.5" /> Aprovar

                                </Button>

                                <Button size="sm" variant="outline" onClick={() => handleUpdateSubmissionStatus(s, 'REJEITADO')} className="gap-1 cursor-pointer">

                                  <XCircle className="h-3.5 w-3.5" /> Rejeitar

                                </Button>

                              </div>

                            )}

                          </div>

                        ))}

                      </div>

                    )}

                  </CardContent>

                </Card>

              </TabsContent>

            </>

          )}

        </Tabs>

      </div>

    </div>

  )

}

export default Profile
