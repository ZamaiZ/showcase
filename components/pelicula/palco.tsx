"use client"

import { useEffect } from "react"

import type { Lingua } from "@/lib/pelicula/textos"

import { iniciar } from "./motor"

/** Liga o motor à página já entregue pelo servidor. */
export function Palco({ lingua }: { lingua: Lingua }) {
  useEffect(() => iniciar(document.querySelector<HTMLElement>(".pelicula")!, lingua), [lingua])
  return null
}
