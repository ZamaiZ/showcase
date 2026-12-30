import { Pagina } from "@/components/pelicula/pagina"
import { pageMetadata } from "@/lib/site"

export const metadata = pageMetadata(1)

export default function Page() {
  return <Pagina lingua={1} />
}
