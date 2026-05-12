import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { Providers } from '@/components/Providers'

const inter = Inter({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'Carpool PK — Safar Sath, Kharcha Aadha',
  description:
    'Pakistan’s friendly carpool network. Drivers post routes, passengers split fuel in PKR — Karachi, Lahore, Islamabad & beyond.',
  keywords: [
    'carpool Pakistan',
    'ride share PKR',
    'fuel sharing',
    'Karachi Lahore Islamabad commute',
  ].join(', '),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0f172a',
                color: '#fff',
                borderRadius: '12px',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}
