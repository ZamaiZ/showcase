import type { Metadata } from "next"
import { Geist, Geist_Mono, Inter } from "next/font/google"

import { ThemeProvider } from "@/components/theme-provider"
import { siteDescription, siteName, siteUrl } from "@/lib/site"
import { cn } from "@/lib/utils"

import "./globals.css"

const geistHeading = Geist({ subsets: ["latin"], variable: "--font-heading" })
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const fontMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Projetos · Showcase",
    template: "%s · Showcase",
  },
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Projetos · Showcase",
    description: siteDescription,
    type: "website",
    locale: "pt_BR",
    siteName,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Projetos · Showcase",
    description: siteDescription,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable,
        geistHeading.variable,
      )}
    >
      <body className="min-h-svh">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}

