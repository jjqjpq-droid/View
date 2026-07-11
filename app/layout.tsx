import type { Metadata } from "next"
import { Inter, Anton } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
})

const anton = Anton({
  subsets: ["latin"],
  variable: "--font-anton",
  weight: ["400"],
})

export const metadata: Metadata = {
  title: "bro — Thrift Fashion, Reworn & Reloved",
  description:
    "bro is a curated thrift store for one-of-a-kind clothing. Tap Buy and order instantly on WhatsApp.",
  generator: "v0.app",
}

export const viewport = {
  themeColor: "#F4845F",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`bg-background ${inter.variable} ${anton.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
