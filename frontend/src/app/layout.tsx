import type { Metadata } from 'next'

import React from 'react'

import { Albert_Sans, Geist } from 'next/font/google'

import { AuthProvider } from '../contexts/auth_context'

import './globals.css'

import { Toaster } from 'sonner'

import { ThemeProvider } from '../contexts/theme_context'

import Header from '../components/Header'

import SiteFooter from '../components/SiteFooter'

const albertSans = Albert_Sans({

  variable: '--font-one',

  subsets: ['latin']

})

export const metadata: Metadata = {

  title: 'Lirismo Digital',

  description: 'Sua plataforma de leitura',

}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {

  return (

    <html lang="pt-br">

      <body className={`${albertSans.variable} antialiased`}>

        <ThemeProvider>

          <AuthProvider>

            <Header />

            <main>{children}</main>

            <SiteFooter />

            <Toaster richColors position='top-center' />

          </AuthProvider>

        </ThemeProvider>

      </body>

    </html>

  )

}