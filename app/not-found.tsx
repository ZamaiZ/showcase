import type { Metadata } from "next"

import { NotFoundExperience } from "@/components/not-found/not-found-experience"

export const metadata: Metadata = {
  title: "Página não encontrada",
  description: "Este endereço não corresponde a uma página do showcase.",
}

export default function NotFound() {
  return <NotFoundExperience />
}

