import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DashboardPro — Team Analytics Dashboard',
  description: 'Visualize your team\'s work from Linear and JIRA',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-bg-dark text-text-primary min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  )
}
