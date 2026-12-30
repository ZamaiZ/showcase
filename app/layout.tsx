import type { Metadata, Viewport } from "next"
import { Gloock, Schibsted_Grotesk, Spline_Sans_Mono } from "next/font/google"

import { siteName, siteUrl } from "@/lib/site"
import { cn } from "@/lib/utils"

import "./globals.css"

const heading = Gloock({ weight: "400", subsets: ["latin"], variable: "--font-heading" })
const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" })
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: siteName,
    template: `%s · ${siteName}`,
  },
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#1a0f12",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={cn("dark antialiased", heading.variable, sans.variable, mono.variable)}
    >
      <body className="min-h-svh">{children}</body>
    </html>
  )
}
