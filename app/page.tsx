import Portfolio from "@/components/portfolio/portfolio"
import { getPortfolioStructuredData } from "@/lib/structured-data"

export default function Page() {
  const structuredData = JSON.stringify(getPortfolioStructuredData()).replace(
    /</g,
    "\\u003c",
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <Portfolio />
    </>
  )
}

