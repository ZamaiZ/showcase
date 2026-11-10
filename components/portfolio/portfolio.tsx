"use client"

import Image from "next/image"
import { useTheme } from "next-themes"
import {
  Activity,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  ExternalLink,
  Layers3,
  Leaf,
  Moon,
  PanelsTopLeft,
  PawPrint,
  QrCode,
  Search,
  Smartphone,
  Sprout,
  Sun,
  Utensils,
  X,
  type LucideIcon,
} from "lucide-react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  type Variants,
} from "motion/react"
import {
  useEffect,
  useState,
  type Dispatch,
  type KeyboardEvent as ReactKeyboardEvent,
  type SetStateAction,
} from "react"

import {
  archiveProjects,
  featuredProjects,
  tavviVersions,
  type ArchiveProject,
  type FeaturedProject,
  type PortfolioImage,
  type TavviVersion,
} from "@/lib/portfolio-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const archiveIcons: Record<ArchiveProject["icon"], LucideIcon> = {
  nfc: QrCode,
  astro: PanelsTopLeft,
  seo: Search,
  zamai: Activity,
  movi: Smartphone,
  madri: Leaf,
  bl: Sprout,
  youtube: Download,
}

const projectIcons: Record<FeaturedProject["icon"], LucideIcon> = {
  suite: ChartNoAxesCombined,
  ehfi: Layers3,
  petshop: PawPrint,
}

const revealVariants: Record<"tavvi" | "suite" | "ehfi" | "petshop", Variants> = {
  tavvi: {
    hidden: { opacity: 0, y: 34, scale: 0.988 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 74, damping: 20 },
    },
  },
  suite: {
    hidden: { opacity: 0, x: -36 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { type: "spring", stiffness: 72, damping: 22 },
    },
  },
  ehfi: {
    hidden: { opacity: 0, y: 28, scale: 0.99 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 82, damping: 21 },
    },
  },
  petshop: {
    hidden: { opacity: 0, x: 36 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { type: "spring", stiffness: 68, damping: 22 },
    },
  },
}

type ViewerState = {
  images: PortfolioImage[]
  index: number
} | null

function RepositoryLink({
  href,
  label = "Repositório",
  className = "",
}: {
  href: string
  label?: string
  className?: string
}) {
  return (
    <a
      className={`repository-link ${className}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Code2 aria-hidden="true" />
      <span>{label}</span>
      <ArrowUpRight aria-hidden="true" className="repository-link__arrow" />
    </a>
  )
}

function ImageButton({
  image,
  images,
  index,
  onOpen,
  className = "",
  reducedMotion,
}: {
  image: PortfolioImage
  images: PortfolioImage[]
  index: number
  onOpen: (images: PortfolioImage[], index: number) => void
  className?: string
  reducedMotion: boolean
}) {
  return (
    <motion.button
      type="button"
      className={`screenshot-button ${className}`}
      onClick={() => onOpen(images, index)}
      aria-label={`Ampliar imagem: ${image.label}`}
      whileHover={reducedMotion ? undefined : { y: -3, scale: 1.012 }}
      whileTap={reducedMotion ? undefined : { scale: 0.99 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
    >
      <Image
        src={image.src}
        alt=""
        width={image.width}
        height={image.height}
        sizes="(max-width: 700px) 92vw, (max-width: 1100px) 70vw, 920px"
        className="screenshot-image"
      />
      <span className="screenshot-label">
        <span>{image.label}</span>
        <ArrowUpRight aria-hidden="true" />
      </span>
    </motion.button>
  )
}

function ProjectGallery({
  images,
  projectId,
  onOpen,
  reducedMotion,
}: {
  images: PortfolioImage[]
  projectId: string
  onOpen: (images: PortfolioImage[], index: number) => void
  reducedMotion: boolean
}) {
  if (projectId === "tavvi") {
    return (
      <div className="case-gallery case-gallery--tavvi">
        <ImageButton
          image={images[0]}
          images={images}
          index={0}
          onOpen={onOpen}
          className="tavvi-screen tavvi-screen--desktop"
          reducedMotion={reducedMotion}
        />
        <ImageButton
          image={images[1]}
          images={images}
          index={1}
          onOpen={onOpen}
          className="tavvi-screen tavvi-screen--mobile"
          reducedMotion={reducedMotion}
        />
        <ImageButton
          image={images[2]}
          images={images}
          index={2}
          onOpen={onOpen}
          className="tavvi-screen tavvi-screen--identifiers"
          reducedMotion={reducedMotion}
        />
        <span className="gallery-caption">03 telas · TAVVI Legacy</span>
      </div>
    )
  }

  const [leadImage, ...supportingImages] = images

  return (
    <div className={`case-gallery case-gallery--${projectId}`}>
      <ImageButton
        image={leadImage}
        images={images}
        index={0}
        onOpen={onOpen}
        className="gallery-lead"
        reducedMotion={reducedMotion}
      />
      <div className="gallery-thumbnails">
        {supportingImages.map((image, imageIndex) => (
          <ImageButton
            key={image.src}
            image={image}
            images={images}
            index={imageIndex + 1}
            onOpen={onOpen}
            className="gallery-thumbnail"
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
      <span className="gallery-caption">
        {String(images.length).padStart(2, "0")} telas · Clique para ampliar
      </span>
    </div>
  )
}

function TavviAppArtwork() {
  return (
    <div className="tavvi-app-art" aria-hidden="true">
      <div className="tavvi-app-art__orbit tavvi-app-art__orbit--one" />
      <div className="tavvi-app-art__orbit tavvi-app-art__orbit--two" />
      <div className="tavvi-app-art__wordmark">
        <span>VERSÃO 02</span>
        <strong>
          TAVVI
          <em>App</em>
        </strong>
        <span>Descoberta · Gestão · Onboarding</span>
      </div>
      <div className="tavvi-app-art__index">02 / 02</div>
    </div>
  )
}

function VersionPanel({
  version,
  reducedMotion,
}: {
  version: TavviVersion
  reducedMotion: boolean
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={version.id}
        id="tavvi-version-panel"
        role="tabpanel"
        aria-labelledby={`tavvi-tab-${version.id}`}
        className="version-copy"
        initial={
          reducedMotion ? false : { opacity: 0, y: 12, filter: "blur(3px)" }
        }
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={
          reducedMotion ? undefined : { opacity: 0, y: -8, filter: "blur(3px)" }
        }
        transition={reducedMotion ? { duration: 0.01 } : { duration: 0.28 }}
      >
        <span className="version-status">
          <span className="version-status__dot" />
          {version.status}
        </span>
        <p>{version.description}</p>
        <RepositoryLink href={version.repository} label="Abrir repositório" />
      </motion.div>
    </AnimatePresence>
  )
}

function TavviCase({
  onOpen,
  reducedMotion,
}: {
  onOpen: (images: PortfolioImage[], index: number) => void
  reducedMotion: boolean
}) {
  const [activeId, setActiveId] = useState<TavviVersion["id"]>("legacy")
  const activeVersion =
    tavviVersions.find((version) => version.id === activeId) ?? tavviVersions[0]

  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault()
      const nextId = activeId === "legacy" ? "app" : "legacy"
      setActiveId(nextId)
      document.getElementById(`tavvi-tab-${nextId}`)?.focus()
    }
  }

  return (
    <motion.article
      className="case-card case-card--tavvi"
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.16 }}
      variants={revealVariants.tavvi}
    >
      <div className="case-topline">
        <span className="case-index">01 <span>/ 04</span></span>
        <span className="case-topline__right">
          <Utensils aria-hidden="true" />
          Gastronomia · Produto digital
        </span>
      </div>
      <div className="case-main case-main--tavvi">
        <div className="case-copy">
          <div className="case-title-row">
            <h3 className="case-title">TAVVI</h3>
            <span className="case-title-mark">01</span>
          </div>
          <p className="case-description">
            Ferramentas para restaurantes, do cardápio digital à nova aplicação.
          </p>
          <div
            className="version-tabs"
            role="tablist"
            aria-label="Versões do TAVVI"
          >
            {tavviVersions.map((version) => (
              <button
                key={version.id}
                id={`tavvi-tab-${version.id}`}
                type="button"
                role="tab"
                aria-selected={activeId === version.id}
                aria-controls="tavvi-version-panel"
                tabIndex={activeId === version.id ? 0 : -1}
                className="version-tab"
                onClick={() => setActiveId(version.id)}
                onKeyDown={handleTabKeyDown}
              >
                {version.label}
                {version.id === "app" && <span className="version-tab__new">NOVA</span>}
              </button>
            ))}
          </div>
          <VersionPanel version={activeVersion} reducedMotion={reducedMotion} />
          <div className="case-tags" aria-label="Áreas do projeto">
            <Badge variant="outline">Cardápio digital</Badge>
            <Badge variant="outline">Operação</Badge>
            <Badge variant="outline">NFC</Badge>
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeVersion.id}
            className="case-visual case-visual--tavvi"
            initial={
              reducedMotion ? false : { opacity: 0, scale: 0.985, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.99, y: -8 }}
            transition={reducedMotion ? { duration: 0.01 } : { duration: 0.34 }}
          >
            {activeVersion.id === "legacy" ? (
              <ProjectGallery
                images={activeVersion.images}
                projectId="tavvi"
                onOpen={onOpen}
                reducedMotion={reducedMotion}
              />
            ) : (
              <TavviAppArtwork />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="case-bottomline">
        <span>TAVVI Legacy ↔ TAVVI App</span>
        <span>01 — 02</span>
      </div>
    </motion.article>
  )
}

function FeaturedCase({
  project,
  onOpen,
  reducedMotion,
}: {
  project: FeaturedProject
  onOpen: (images: PortfolioImage[], index: number) => void
  reducedMotion: boolean
}) {
  const Icon = projectIcons[project.icon]

  return (
    <motion.article
      className={`case-card case-card--${project.id}`}
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.16 }}
      variants={revealVariants[project.id]}
    >
      <div className="case-topline">
        <span className="case-index">
          {project.number} <span>/ 04</span>
        </span>
        <span className="case-topline__right">
          <Icon aria-hidden="true" />
          {project.category}
        </span>
      </div>
      <div className={`case-main case-main--${project.id}`}>
        <div className="case-copy">
          <div className="case-title-row">
            <h3 className="case-title">{project.title}</h3>
            <span className="case-title-mark">{project.number}</span>
          </div>
          <p className="case-description">{project.description}</p>
          <div className="case-tags" aria-label={`Áreas de ${project.title}`}>
            {project.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          <RepositoryLink href={project.repository} label="Abrir repositório" />
        </div>
        <ProjectGallery
          images={project.images}
          projectId={project.id}
          onOpen={onOpen}
          reducedMotion={reducedMotion}
        />
      </div>
      <div className="case-bottomline">
        <span>{project.title}</span>
        <span>{String(project.images.length).padStart(2, "0")} telas</span>
      </div>
    </motion.article>
  )
}

function ArchiveCard({ project }: { project: ArchiveProject }) {
  const Icon = archiveIcons[project.icon]

  return (
    <motion.li
      className="archive-item"
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { type: "spring", stiffness: 120, damping: 22 },
        },
      }}
    >
      <a
        className="archive-card"
        href={project.repository}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir repositório público de ${project.title} em nova guia`}
      >
        <div className="archive-card__top">
          <span className="archive-index">{project.number}</span>
          <span className="archive-icon">
            <Icon aria-hidden="true" />
          </span>
          <ExternalLink aria-hidden="true" className="archive-external" />
        </div>
        <div className="archive-card__body">
          <span className="archive-category">{project.category}</span>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>
        <span className="archive-card__bottom">
          <span>Ver repositório</span>
          <ArrowUpRight aria-hidden="true" />
        </span>
      </a>
    </motion.li>
  )
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const isDark = mounted && resolvedTheme === "dark"

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      className="theme-toggle"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
      title={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
    >
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  )
}

function ProjectViewer({
  viewer,
  setViewer,
  reducedMotion,
}: {
  viewer: ViewerState
  setViewer: Dispatch<SetStateAction<ViewerState>>
  reducedMotion: boolean
}) {
  const activeImage = viewer?.images[viewer.index]

  useEffect(() => {
    if (!viewer) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
      event.preventDefault()
      setViewer((current) => {
        if (!current) return current
        const offset = event.key === "ArrowRight" ? 1 : -1
        const index =
          (current.index + offset + current.images.length) % current.images.length
        return { ...current, index }
      })
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [setViewer, viewer])

  function navigate(offset: number) {
    setViewer((current) => {
      if (!current) return current
      const index =
        (current.index + offset + current.images.length) % current.images.length
      return { ...current, index }
    })
  }

  return (
    <Dialog
      open={viewer !== null}
      onOpenChange={(open) => {
        if (!open) setViewer(null)
      }}
    >
      <DialogContent className="viewer-dialog" showCloseButton={false}>
        {activeImage && viewer && (
          <>
            <DialogHeader className="sr-only">
              <DialogTitle>{activeImage.label}</DialogTitle>
              <DialogDescription>{activeImage.alt}</DialogDescription>
            </DialogHeader>
            <div className="viewer-topline">
              <div>
                <span className="viewer-eyebrow">Visualização do projeto</span>
                <p>{activeImage.label}</p>
              </div>
              <span className="viewer-count" aria-live="polite">
                {String(viewer.index + 1).padStart(2, "0")} / {String(viewer.images.length).padStart(2, "0")}
              </span>
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-lg"
                    className="viewer-close"
                    aria-label="Fechar visualização"
                  />
                }
              >
                <X aria-hidden="true" />
                <span className="sr-only">Fechar visualização</span>
              </DialogClose>
            </div>
            <div className="viewer-image-stage">
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="viewer-arrow viewer-arrow--previous"
                onClick={() => navigate(-1)}
                aria-label="Imagem anterior"
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeImage.src}
                  className="viewer-image-wrap"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.985, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.99, y: -5 }}
                  transition={reducedMotion ? { duration: 0.01 } : { duration: 0.24 }}
                >
                  <Image
                    src={activeImage.src}
                    alt={activeImage.alt}
                    width={activeImage.width}
                    height={activeImage.height}
                    sizes="(max-width: 900px) 94vw, 82vw"
                    className="viewer-image"
                  />
                </motion.div>
              </AnimatePresence>
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="viewer-arrow viewer-arrow--next"
                onClick={() => navigate(1)}
                aria-label="Próxima imagem"
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
            <div className="viewer-footer">
              <span>{activeImage.alt}</span>
              <span>Use ← e → para navegar</span>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function Portfolio() {
  const reducedMotion = Boolean(useReducedMotion())
  const { scrollYProgress } = useScroll()
  const [viewer, setViewer] = useState<ViewerState>(null)

  function openViewer(images: PortfolioImage[], index: number) {
    setViewer({ images, index })
  }

  return (
    <div className="portfolio-shell" id="top">
      {!reducedMotion && (
        <motion.div
          className="scroll-progress"
          style={{ scaleX: scrollYProgress }}
          aria-hidden="true"
        />
      )}
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="Projetos — início">
          <span className="brand-mark">
            <Layers3 aria-hidden="true" />
          </span>
          <span className="brand-name">Projetos</span>
        </a>
        <nav className="main-nav" aria-label="Navegação principal">
          <a href="#projects">Projetos</a>
          <a href="#archive">Arquivo</a>
        </nav>
        <div className="header-tools">
          <span className="header-location">
            <span className="status-dot" />
            Portfólio · 2026
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-topline">
            <span>PORTFÓLIO / PROJETOS</span>
            <span>04 selecionados <i /> 08 no arquivo</span>
          </div>
          <div className="hero-main">
            <motion.h1
              id="page-title"
              className="hero-title"
              initial={reducedMotion ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { type: "spring", stiffness: 70, damping: 20, delay: 0.06 }
              }
            >
              <em>Showcase</em>
              <span className="hero-title-period">.</span>
            </motion.h1>
            <motion.div
              className="hero-aside"
              initial={reducedMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { type: "spring", stiffness: 80, damping: 20, delay: 0.22 }
              }
            >
              <span className="hero-aside__label">Projetos digitais</span>
              <p>Produto <i /> Web <i /> Mobile <i /> Ferramentas</p>
              <a href="#projects" className="hero-scroll-link">
                Explorar projetos
                <ArrowDownRight aria-hidden="true" />
              </a>
            </motion.div>
          </div>
          <div className="hero-bottomline">
            <span>Seleção de projetos, sistemas e experimentos</span>
            <span className="hero-bottomline__mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </span>
          </div>
        </section>

        <section id="projects" className="projects-section" aria-labelledby="projects-title">
          <div className="section-heading">
            <div>
              <span className="section-kicker">01 — 04 / SELEÇÃO</span>
              <h2 id="projects-title">Projetos em destaque</h2>
            </div>
            <span className="section-side-note">
              <span className="section-side-note__line" />
              Quatro projetos · quinze telas
            </span>
          </div>
          <div className="case-list">
            <TavviCase onOpen={openViewer} reducedMotion={reducedMotion} />
            {featuredProjects.map((project) => (
              <FeaturedCase
                key={project.id}
                project={project}
                onOpen={openViewer}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        </section>

        <section id="archive" className="archive-section" aria-labelledby="archive-title">
          <div className="section-heading section-heading--archive">
            <div>
              <span className="section-kicker">05 — 12 / ARQUIVO</span>
              <h2 id="archive-title">Outros projetos</h2>
            </div>
            <span className="section-side-note">
              <span className="section-side-note__line" />
              Repositórios públicos
            </span>
          </div>
          <motion.ul
            className="archive-grid"
            initial={reducedMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: reducedMotion ? 0 : 0.055 },
              },
            }}
          >
            {archiveProjects.map((project) => (
              <ArchiveCard key={project.number} project={project} />
            ))}
          </motion.ul>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#top">
          <span className="brand-mark brand-mark--small">
            <Layers3 aria-hidden="true" />
          </span>
          <span>Projetos</span>
        </a>
        <span className="footer-note">Projetos selecionados · 2026</span>
        <a className="back-to-top" href="#top">
          Voltar ao início <ArrowUp aria-hidden="true" />
        </a>
      </footer>

      <ProjectViewer
        viewer={viewer}
        setViewer={setViewer}
        reducedMotion={reducedMotion}
      />
    </div>
  )
}

