import { Pagina } from "@/components/pelicula/pagina"
import { pageMetadata } from "@/lib/site"

export const metadata = pageMetadata(0)

export default function Page() {
  return <Pagina lingua={0} />
}
