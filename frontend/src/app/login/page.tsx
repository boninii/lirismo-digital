'use client'

import React, { useState } from 'react'

import Link from 'next/link'

import { useRouter } from 'next/navigation'

import { Eye, EyeOff, Loader2 } from 'lucide-react'

import { useAuth } from '../../contexts/auth_context'

const Login: React.FC = () => {

  const [email_value, setEmailValue] = useState<string>('')

  const [password_value, setPasswordValue] = useState<string>('')

  const [show_password, setShowPassword] = useState<boolean>(false)

  const [is_loading, setIsLoading] = useState<boolean>(false)

  const { login } = useAuth()

  const router = useRouter()

  const togglePassword = () => {

    setShowPassword(!show_password)

  }

  const handleSubmit = async (event_data: React.FormEvent) => {

    event_data.preventDefault()

    setIsLoading(true)

    const success_value = await login(email_value, password_value)

    setIsLoading(false)

    if (success_value) {

      router.push('/shelf')

    }

  }

  return (

    <div className="flex min-h-screen items-center justify-center px-4 py-20">

      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card/70 shadow-[0_30px_80px_-50px_oklch(0.30_0.030_60_/_0.55)] backdrop-blur md:grid-cols-2">

        <aside className="relative hidden flex-col justify-between bg-secondary/60 p-10 md:flex">

          <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            Lirismo Digital

          </p>

          <div className="flex flex-col gap-4">

            <h2 className="font-display text-[42px] leading-[1.05] text-foreground">

              Volte para a sua

              <br />

              <span className="font-display-italic text-primary">próxima página.</span>

            </h2>

            <p className="max-w-[34ch] text-[14px] leading-[1.65] text-foreground/75">

              Sua estante guarda exatamente onde você parou. Entre, prepare o café

              e siga lendo no seu tempo.

            </p>

          </div>

          <p className="font-display-italic text-[14px] text-muted-foreground">

            “a leitura é uma conversa com a pessoa mais paciente do mundo.”

          </p>

        </aside>

        <div className="animate-fade-rise flex flex-col justify-center gap-8 p-8 sm:p-12">

          <div>

            <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

              Entrar

            </p>

            <h1 className="mt-3 font-display text-[34px] leading-[1.05] text-foreground">

              Bem-vindo de <span className="font-display-italic text-primary">volta</span>

            </h1>

            <p className="mt-2 text-[14px] text-muted-foreground">

              Acesse sua estante e continue de onde parou.

            </p>

          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            <div className="flex flex-col gap-1.5">

              <label className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">

                E-mail

              </label>

              <input

                type='email'

                required

                value={email_value}

                onChange={(event_data) => setEmailValue(event_data.target.value)}

                className="w-full rounded-2xl border border-transparent bg-secondary/50 px-4 py-3 text-[14px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-[border-color,background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card focus:shadow-[0_0_0_4px_oklch(0.825_0.072_88_/_0.35)]"

                placeholder='seu@email.com'

                autoComplete='email'

              />

            </div>

            <div className="flex flex-col gap-1.5">

              <label className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">

                Senha

              </label>

              <div className="relative">

                <input

                  type={show_password ? 'text' : 'password'}

                  required

                  value={password_value}

                  onChange={(event_data) => setPasswordValue(event_data.target.value)}

                  className="w-full rounded-2xl border border-transparent bg-secondary/50 px-4 py-3 pr-12 text-[14px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-[border-color,background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card focus:shadow-[0_0_0_4px_oklch(0.825_0.072_88_/_0.35)]"

                  placeholder='••••••••'

                  autoComplete='current-password'

                />

                <button

                  type='button'

                  onClick={togglePassword}

                  aria-label={show_password ? 'Ocultar senha' : 'Mostrar senha'}

                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"

                >

                  {show_password ? <EyeOff size={18} /> : <Eye size={18} />}

                </button>

              </div>

            </div>

            <button

              type='submit'

              disabled={is_loading}

              className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-[14px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90 disabled:opacity-60"

            >

              {is_loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Entrar'}

            </button>

          </form>

          <p className="text-center text-[13px] text-muted-foreground">

            Não tem conta?{' '}

            <Link href='/register' className="font-medium text-primary hover:underline">

              Criar conta

            </Link>

          </p>

        </div>

      </div>

    </div>

  )

}

export default Login
