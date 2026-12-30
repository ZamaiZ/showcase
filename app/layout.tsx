import type { Metadata, Viewport } from "next"
import { Instrument_Serif, Inter_Tight, JetBrains_Mono, Unbounded } from "next/font/google"

import { siteDescription, siteName, siteUrl } from "@/lib/site"
import { cn } from "@/lib/utils"

import "./globals.css"
import "./portfolio.css"

const heading = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--font-heading" })
const brand = Unbounded({ subsets: ["latin"], variable: "--font-brand" })
const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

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

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0b0908",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={cn("dark antialiased", heading.variable, brand.variable, sans.variable, mono.variable)}
    >
      <body className="min-h-svh">{children}</body>
    </html>
  )
}
