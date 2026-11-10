"use client"

import Link from "next/link"
import { ArrowLeft, ArrowUpRight, Layers3 } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import styles from "./not-found-experience.module.css"

export function NotFoundExperience() {
  const reducedMotion = Boolean(useReducedMotion())

  return (
    <main className={styles.page}>
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.dotField} aria-hidden="true" />

      <div className={styles.frame}>
        <header className={styles.header}>
          <Link className={styles.brand} href="/" aria-label="Projetos — início">
            <span className={styles.brandMark}>
              <Layers3 aria-hidden="true" />
            </span>
            <span>Projetos</span>
          </Link>

          <span className={styles.headerNote}>
            <span className={styles.statusDot} aria-hidden="true" />
            Showcase · Navegação
          </span>
        </header>

        <section className={styles.hero} aria-labelledby="not-found-title">
          <div className={styles.visual} aria-hidden="true">
            <div className={styles.visualTopline}>
              <span>Rota desconhecida</span>
              <span>404 / 404</span>
            </div>

            <div className={styles.digits}>
              <motion.span
                initial={reducedMotion ? false : { x: -28, y: 9, rotate: -5, opacity: 0.48, filter: "blur(3px)" }}
                animate={{ x: 0, y: 0, rotate: 0, opacity: 1, filter: "blur(0px)" }}
                transition={{ type: "spring", stiffness: 76, damping: 18, delay: 0.04 }}
              >
                4
              </motion.span>
              <motion.span
                className={styles.digitZero}
                initial={reducedMotion ? false : { y: -32, scale: 0.88, opacity: 0.5, filter: "blur(5px)" }}
                animate={{ y: 0, scale: 1, opacity: 1, filter: "blur(0px)" }}
                transition={{ type: "spring", stiffness: 64, damping: 16, delay: 0.16 }}
              >
                0
              </motion.span>
              <motion.span
                initial={reducedMotion ? false : { x: 28, y: 14, rotate: 5, opacity: 0.46, filter: "blur(3px)" }}
                animate={{ x: 0, y: 0, rotate: 0, opacity: 1, filter: "blur(0px)" }}
                transition={{ type: "spring", stiffness: 82, damping: 19, delay: 0.26 }}
              >
                4
              </motion.span>
            </div>

            <div className={styles.orbitPosition}>
              <motion.div
                className={styles.orbit}
                animate={reducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 54, repeat: Infinity, ease: "linear" }}
              >
                <span className={styles.orbitNode} />
              </motion.div>
            </div>

            <svg className={styles.trace} viewBox="0 0 520 220" fill="none">
              <motion.path
                d="M8 178C92 178 85 46 179 46h131c82 0 64 128 153 128h49"
                initial={reducedMotion ? false : { opacity: 0.12 }}
                animate={{ opacity: 0.42 }}
                transition={{ duration: reducedMotion ? 0 : 1.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.22 }}
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 7"
              />
              <motion.circle
                cx="8"
                cy="178"
                r="3"
                initial={reducedMotion ? false : { opacity: 0.3, scale: 0.7 }}
                animate={reducedMotion ? { opacity: 0.7, scale: 1 } : { opacity: [0.35, 1, 0.35], scale: [0.82, 1.12, 0.82] }}
                transition={reducedMotion ? { duration: 0 } : { duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
                fill="currentColor"
                style={{ transformOrigin: "center" }}
              />
            </svg>

            <div className={styles.visualFootline}>
              <span>Destino não localizado</span>
              <span className={styles.coordinate}>— — / 00</span>
            </div>
          </div>

          <div className={styles.copy}>
            <motion.p
              className={styles.eyebrow}
              initial={reducedMotion ? false : { opacity: 0.55, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.18 }}
            >
              Caminho fora do mapa
            </motion.p>

            <motion.h1
              id="not-found-title"
              className={styles.title}
              initial={reducedMotion ? false : { opacity: 0.58, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1], delay: 0.28 }}
            >
              Página não encontrada.
            </motion.h1>

            <motion.p
              className={styles.description}
              initial={reducedMotion ? false : { opacity: 0.58, y: 13 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
            >
              Este endereço não corresponde a uma página do showcase.
            </motion.p>

            <div className={styles.actions}>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0.75, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.52 }}
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              >
                <Link className={styles.homeAction} href="/">
                  <ArrowLeft aria-hidden="true" />
                  Voltar ao início
                </Link>
              </motion.div>

              <motion.div
                initial={reducedMotion ? false : { opacity: 0.72, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut", delay: 0.64 }}
                whileHover={reducedMotion ? undefined : { x: 3 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              >
                <Link className={styles.projectsAction} href="/#projects">
                  Explorar projetos
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        <footer className={styles.footer}>
          <span className={styles.footerLabel}>SHOWCASE / 404</span>
          <span className={styles.footerRule} aria-hidden="true" />
          <Link href="/#archive" className={styles.archiveLink}>
            Arquivo de projetos
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </main>
  )
}

