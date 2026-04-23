import type { Metadata } from 'next'
import { Geologica } from 'next/font/google'
import './globals.css'

const geologica = Geologica({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'VK Sales CRM',
  description: 'Управление лидами из ВКонтакте',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={geologica.variable}>
      <body className="min-h-screen bg-[#080d1a] font-sans antialiased">{children}</body>
    </html>
  )
}
