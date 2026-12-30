import type { ProjetoId } from "@/lib/pelicula/textos"

import type { Cena } from "./base"
import { casamento } from "./casamento"
import { ehfi } from "./ehfi"
import { ozma } from "./ozma"
import { petshop } from "./petshop"
import { quarto } from "./quarto"
import { robo } from "./robo"
import { suite } from "./suite"
import { tavvi } from "./tavvi"
import { wishlist } from "./wishlist"

export const CENAS: Record<ProjetoId, Cena> = { tavvi, quarto, ozma, casamento, wishlist, robo, suite, ehfi, petshop }
