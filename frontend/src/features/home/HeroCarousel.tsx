import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
  type TouchEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { AuthForm, type AuthMode } from '../auth/AuthPage'
import { useAppTheme } from '../../theme/useAppTheme'
import { heroThemeStyles, type HeroThemeStyle } from './heroTheme'

type HeroIllustration = 'beach' | 'mountains' | 'city' | 'countryside'

interface HeroSlideData {
  title: string
  accentTitle: string
  subtitle: string
  altText: string
  themeIndex: number
  themeStyle: HeroThemeStyle
  illustration: HeroIllustration
}

const slides: readonly HeroSlideData[] = [
  {
    title: 'Bring everyone along.',
    accentTitle: 'One trip, all together.',
    subtitle:
      'Invite friends by email to join your trip, share ideas, and keep everyone connected from the first plan to the last stop.',
    altText: 'A winding road through a lush tropical island with bright leaves, flowers, and a colorful bird.',
    themeIndex: 3,
    themeStyle: heroThemeStyles[3],
    illustration: 'countryside',
  },
  {
    title: 'Keep costs clear.',
    accentTitle: 'Split with confidence.',
    subtitle:
      'Track shared expenses, see who owes what, and split costs fairly so everyone can focus on the trip.',
    altText: 'A tropical beach at sunrise with turquoise waves, golden sand, palms, and a striped umbrella.',
    themeIndex: 1,
    themeStyle: heroThemeStyles[1],
    illustration: 'beach',
  },
  {
    title: 'TripMate makes it easy.',
    accentTitle: 'Better trips, together.',
    subtitle:
      'Bring your people and plans together, keeping every trip detail in one place from the first idea to the journey home.',
    altText: 'A tropical night skyline with a glowing moon, twinkling stars, silhouetted palms, and a warm lantern.',
    themeIndex: 0,
    themeStyle: heroThemeStyles[0],
    illustration: 'city',
  },
  {
    title: 'A plan for every day.',
    accentTitle: 'Room for detours.',
    subtitle:
      'Build a shared itinerary with times, places, and notes, so everyone knows what’s next and can enjoy the day.',
    altText: 'Layered teal mountains with pink-tinted snowy peaks, pine trees, and a yellow sun.',
    themeIndex: 2,
    themeStyle: heroThemeStyles[2],
    illustration: 'mountains',
  },
]

interface HeroSlideProps {
  slide: HeroSlideData
  index: number
  ctaHref: string
  ctaLabel: string
  showCta: boolean
  reducedMotion: boolean
  authMode: 'idle' | 'login' | 'signup'
  onAuthModeChange?: (mode: 'login' | 'signup') => void
  onCloseAuth?: () => void
  onCtaClick?: (trigger: HTMLButtonElement) => void
}

function TravelIllustration({ slide }: { slide: HeroSlideData }) {
  let scene: ReactNode

  switch (slide.illustration) {
    case 'beach':
      scene = (
        <>
          <circle cx="466" cy="117" r="76" fill="#fff7bd" opacity=".28" />
          <circle cx="466" cy="117" r="48" fill="#ffda53" />
          <g className="hero-scene-cloud">
            <path d="M177 123c4-17 28-22 39-7 11-27 51-25 59 4 23-5 38 24 21 39H184c-20-4-23-25-7-36z" fill="#fffdf2" opacity=".86" />
          </g>
          <path d="M0 219c80-30 151 23 235-4s145-20 223 5 122-4 182-28v167H0z" fill="#55c9c5" />
          <path d="M0 274c84-26 144 25 230 2s147-23 224 2 126-3 186-24v173H0z" fill="#19aeb2" />
          <path d="M0 334c89-24 153 25 236 4s143-20 218 2 130 0 186-20v180H0z" fill="#087f8d" />
          <path d="M0 370c104-24 172 20 267 7 82-12 171-15 254 9 44 13 81 10 119 1v113H0z" fill="#f4c66d" />
          <path d="M31 393c74-14 126 8 179 3m223 37c54-17 111-16 169-2" fill="none" stroke="#ffe49a" strokeLinecap="round" strokeWidth="7" />
          <g className="hero-scene-palm">
            <path d="M92 356c15-71 21-133 4-198 20 49 24 111 8 198z" fill="#94633d" />
            <path d="M105 168c-39-29-69-30-94-12 33-4 57 7 76 24-37-15-65-9-86 10 43-7 75 4 99 23-34-6-59 1-77 20 36-8 66 3 92 21 3-27 8-46 17-67 29-20 60-25 95-14-28 3-50 15-68 34 31-19 62-22 92-10-38 7-68 29-91 63h-23c-1-40-9-70-32-92z" fill="#18765b" />
            <path d="M101 188c-18-32-43-48-77-51 26 15 43 34 53 60m48-9c18-34 46-52 83-56-29 17-47 38-59 66" fill="none" stroke="#4cae67" strokeLinecap="round" strokeWidth="8" />
          </g>
          <g className="hero-scene-palm">
            <path d="M579 383c-9-59-11-104-1-151-14 37-18 85-7 151z" fill="#98613b" />
            <path d="M578 239c-30-22-53-24-73-11 26-2 44 6 59 19-28-11-50-6-66 9 33-5 57 3 75 18-26-5-45 0-59 15 29-5 51 5 70 20 1-22 5-37 12-54 21-15 46-19 72-11-22 2-39 11-53 26 24-14 48-16 70-7-29 6-51 21-69 47h-18c-1-29-7-52-20-71z" fill="#18765b" />
          </g>
          <path d="M486 379v62" stroke="#81553b" strokeLinecap="round" strokeWidth="5" />
          <path d="M443 379c5-29 20-44 43-47 24 3 40 18 45 47z" fill="#ff6f61" />
          <path d="M457 377c4-19 12-32 25-39v42h-25zm27-39c13 7 21 20 25 39h-25z" fill="#ffcf4f" />
          <path d="M437 382h103" stroke="#fff8dc" strokeLinecap="round" strokeWidth="7" />
          <path d="M123 329c16-7 29-7 40 0m232 34c24-9 48-8 71 1m-21 25c19-7 37-6 55 1" fill="none" stroke="#e8ffff" strokeLinecap="round" strokeWidth="6" opacity=".9" />
        </>
      )
      break
    case 'mountains':
      scene = (
        <>
          <circle cx="490" cy="115" r="66" fill="#ffe66d" opacity=".28" />
          <circle cx="490" cy="115" r="40" fill="#ffdc51" />
          <g className="hero-scene-cloud">
            <path d="M127 125c5-17 27-21 39-6 11-25 47-24 55 4 19-4 34 18 23 33H139c-18-3-24-20-12-31z" fill="#fffdf8" opacity=".88" />
          </g>
          <path d="m0 351 159-224 90 112 117-172 274 283v150H0z" fill="#58a9a2" />
          <path d="m159 127 48 69-38-11-17 21-17-19-34 10zm207-60 61 86-44-20-18 23-18-23-42 17z" fill="#fffaf0" />
          <path d="m0 371 184-164 105 112 111-116 240 193v104H0z" fill="#33868b" />
          <path d="m184 207 48 65-42-13-18 23-17-19-33 11zm216-4 49 62-38-14-17 20-17-18-35 13z" fill="#fff7f0" />
          <path d="m0 409 155-96 117 62 116-81 252 96v110H0z" fill="#67a879" />
          <path d="M0 444c99-28 175 4 259-14 100-22 222-15 381 32v38H0z" fill="#a7d584" />
          <g fill="#1e6656">
            <path d="m74 405 30-67 31 67h-17l24 42H67l24-42zm75 20 23-52 25 52h-14l19 33h-57l19-33z" />
            <path d="m484 390 30-65 30 65h-17l24 40h-74l24-40zm72 21 23-50 24 50h-14l18 32h-55l18-32z" />
          </g>
          <path d="M0 462c92-17 167 11 248 1 110-14 222-12 339 13" fill="none" stroke="#f1a0a0" strokeLinecap="round" strokeWidth="8" opacity=".9" />
        </>
      )
      break
    case 'city':
      scene = (
        <>
          <defs>
            <radialGradient id="lantern-glow">
              <stop offset="0" stopColor="#fff3a3" stopOpacity=".95" />
              <stop offset="1" stopColor="#ff8e52" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="466" cy="115" r="68" fill="#ffe174" opacity=".12" />
          <circle cx="466" cy="115" r="39" fill="#ffe174" />
          <path d="M452 98c12-12 28-15 45-10-9 1-16 6-21 13 10-4 20-3 29 3-18 1-31 10-39 24-11-6-16-16-14-30z" fill="#fff5bd" opacity=".75" />
          <g fill="#fff1b5">
            <circle className="hero-scene-star" cx="93" cy="76" r="3" />
            <circle className="hero-scene-star" cx="162" cy="141" r="2.5" />
            <circle className="hero-scene-star" cx="250" cy="69" r="3" />
            <circle className="hero-scene-star" cx="328" cy="122" r="2" />
            <circle className="hero-scene-star" cx="557" cy="187" r="3" />
            <circle className="hero-scene-star" cx="387" cy="49" r="2.5" />
          </g>
          <path d="M0 312c95-47 165-15 251-37 117-30 216-13 389 35v190H0z" fill="#f08a60" opacity=".72" />
          <path d="M0 365h82V256h48v-55h57v164h41V231h70v-72h61v203h42V267h62v-63h75v177h102v122H0z" fill="#332c64" />
          <path d="M0 398h82v-70h48v-55h57v125h41V273h70v-49h61v174h42v-87h62v-58h75v145h102v102H0z" fill="#211f4c" />
          <g fill="#ffd66f" opacity=".95">
            <path d="M96 222h12v15H96zm0 30h12v15H96zm58-30h12v16h-12zm0 31h12v16h-12zm72 35h13v16h-13zm0 31h13v16h-13zm95-128h14v16h-14zm0 31h14v16h-14zm111 82h13v16h-13zm0 31h13v16h-13zm88-85h14v16h-14zm0 31h14v16h-14z" />
          </g>
          <g className="hero-scene-palm">
            <path d="M73 415c13-67 14-115-2-162 23 40 28 90 10 162z" fill="#171c45" />
            <path d="M72 256c-29-21-52-22-72-9 26-2 44 6 59 18-29-10-50-5-66 10 33-5 57 2 75 17-25-4-44 1-59 16 28-6 52 3 70 19 3-25 8-43 16-61 24-15 48-16 75-5-24 0-42 8-57 24 25-12 48-11 70 1-31 2-56 17-76 44h-17c-3-28-8-51-18-74z" fill="#18234b" />
          </g>
          <g className="hero-scene-palm">
            <path d="M567 418c-9-52-9-90 4-126-19 31-23 70-8 126z" fill="#171c45" />
            <path d="M570 293c-24-17-43-17-59-7 21-1 36 5 49 15-24-8-42-4-55 8 28-3 48 2 63 14-21-3-37 1-50 13 24-4 43 3 58 16 2-20 6-36 13-50 19-12 40-12 62-4-20 1-35 8-48 20 21-10 41-9 59 1-26 2-47 15-64 37h-14c-2-24-6-43-14-63z" fill="#18234b" />
          </g>
          <circle cx="322" cy="399" r="87" fill="url(#lantern-glow)" />
          <path d="m304 385 18-24 18 24v45h-36z" fill="#ffb34e" stroke="#ffe18b" strokeWidth="5" />
          <path d="M311 388h22v26h-22z" fill="#fff0a0" />
          <path d="M298 432h48m-34-77h20" stroke="#553251" strokeLinecap="round" strokeWidth="7" />
        </>
      )
      break
    case 'countryside':
      scene = (
        <>
          <circle cx="470" cy="113" r="43" fill="#fff3a1" />
          <g className="hero-scene-cloud">
            <path d="M181 111c4-16 25-20 36-6 10-24 45-22 52 4 19-4 32 18 22 31H191c-17-3-22-19-10-29z" fill="#fffdf4" opacity=".85" />
          </g>
          <path d="M0 265c88-47 163-36 242 1 77 36 137 28 216-13 63-33 124-17 182 8v239H0z" fill="#66c68d" />
          <path d="M0 320c98-58 166-34 247 13 74 42 150 35 225-9 56-32 119-21 168-9v185H0z" fill="#319b73" />
          <path d="M0 382c107-39 184 9 270 17 89 8 163-47 291-22 32 6 56 13 79 23v105H0z" fill="#147556" />
          <path d="M206 500c35-72 78-110 133-145 39-25 62-62 79-107 11-30 37-53 78-73-24 34-29 62-16 88 16 32 50 51 103 58v179z" fill="#27aeb0" />
          <path d="M268 500c28-52 69-88 118-122 38-26 62-62 79-103 14-34 43-58 83-74-22 31-28 59-16 84 15 34 48 56 96 67" fill="none" stroke="#fff0c2" strokeLinecap="round" strokeWidth="48" />
          <path d="M271 500c30-51 70-85 118-119 38-26 61-62 78-102 14-34 42-58 80-74" fill="none" stroke="#ffb54d" strokeLinecap="round" strokeWidth="5" strokeDasharray="12 14" />
          <g className="hero-scene-palm">
            <path d="M58 389c16-67 17-115 2-162 22 40 26 91 9 162z" fill="#82543b" />
            <path d="M61 230c-28-21-52-22-72-9 26-2 44 6 59 18-29-10-50-5-66 10 33-5 57 2 75 17-25-4-44 1-59 16 28-6 52 3 70 19 3-25 8-43 16-61 24-15 48-16 75-5-24 0-42 8-57 24 25-12 48-11 70 1-31 2-56 17-76 44h-17c-3-28-8-51-18-74z" fill="#126a4b" />
          </g>
          <g className="hero-scene-leaves" fill="#0e7450">
            <path d="M0 252c37 16 57 47 60 94-24-32-43-46-60-49zm0 63c32 8 54 29 68 65-25-21-45-28-68-25zm640-76c-39 17-59 47-62 94 24-32 44-46 62-49zm0 62c-32 8-54 29-68 65 25-21 45-28 68-25z" />
          </g>
          <path d="M449 180c12-15 24-15 37 0-13-5-24-5-37 0zm23 16c10-12 20-12 31 0-10-4-20-4-31 0z" fill="#ed654f" />
          <path d="M460 179c9-7 18-7 27 0-9 7-18 7-27 0zm15 17c7-6 14-6 21 0-7 6-14 6-21 0z" fill="#f7cb43" />
          <path d="M471 178v8m15 6v7" stroke="#8d475c" strokeLinecap="round" strokeWidth="3" />
          <g fill="#ff79a4">
            <circle cx="167" cy="404" r="7" /><circle cx="180" cy="404" r="7" /><circle cx="173" cy="393" r="7" /><circle cx="173" cy="415" r="7" />
          </g>
          <circle cx="173" cy="404" r="4" fill="#ffda53" />
          <g fill="#ffd65c">
            <circle cx="537" cy="396" r="6" /><circle cx="550" cy="396" r="6" /><circle cx="544" cy="386" r="6" /><circle cx="544" cy="406" r="6" />
          </g>
          <circle cx="544" cy="396" r="3.5" fill="#ed654f" />
        </>
      )
      break
  }

  return (
    <svg
      viewBox="0 0 640 500"
      role="img"
      aria-label={slide.altText}
      className="h-auto w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      {scene}
    </svg>
  )
}

function HeroSlide({
  slide,
  index,
  ctaHref,
  ctaLabel,
  showCta,
  reducedMotion,
  authMode,
  onAuthModeChange,
  onCloseAuth,
  onCtaClick,
}: HeroSlideProps) {
  const authOpen = authMode !== 'idle'
  const copyContentRef = useRef<HTMLDivElement>(null)
  const authPanelRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (authOpen) {
      copyContentRef.current?.setAttribute('inert', '')
      authPanelRef.current?.removeAttribute('inert')
    } else {
      copyContentRef.current?.removeAttribute('inert')
      authPanelRef.current?.setAttribute('inert', '')
    }
  }, [authOpen])

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${slides.length}: ${slide.title} ${slide.accentTitle}`}
      className={`grid items-center gap-8 py-12 md:grid-cols-2 md:gap-10 lg:gap-16 lg:py-14${reducedMotion ? '' : ' hero-carousel-fade'}${authOpen ? ' hero-carousel-auth-open' : ''}`}
    >
      <div className="hero-carousel-copy hero-copy-stage max-w-2xl lg:-ml-8 xl:-ml-8 2xl:-ml-24">
        <div
          className={`hero-carousel-copy-content${authOpen ? ' is-hidden' : ''}`}
          aria-hidden={authOpen}
          ref={copyContentRef}
        >
          <h1
            className="hero-carousel-heading text-4xl font-bold leading-tight tracking-tight transition-colors duration-700 sm:text-5xl lg:text-6xl"
            style={{ color: 'var(--hero-foreground)' }}
          >
            {slide.title}{' '}
            <span className="transition-colors duration-700" style={{ color: 'var(--hero-accent)' }}>
              {slide.accentTitle}
            </span>
          </h1>
          <p
            className="mt-5 max-w-xl text-lg leading-8 transition-colors duration-700"
            style={{ color: 'var(--hero-supporting)' }}
          >
            {slide.subtitle}
          </p>
          {showCta && (onCtaClick ? (
            <button
              type="button"
              onClick={(event) => onCtaClick(event.currentTarget)}
              tabIndex={authOpen ? -1 : undefined}
              className="hero-carousel-cta mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-colors duration-700"
              style={{
                backgroundColor: 'var(--hero-accent)',
                color: 'var(--hero-button-text)',
              }}
            >
              {ctaLabel}
              <ArrowRight aria-hidden="true" size={18} />
            </button>
          ) : (
            <Link
              to={ctaHref}
              className="hero-carousel-cta mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-colors duration-700"
              style={{
                backgroundColor: 'var(--hero-accent)',
                color: 'var(--hero-button-text)',
              }}
            >
              {ctaLabel}
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
          ))}
          <p
            className="mt-4 text-sm transition-colors duration-700"
            style={{ color: 'var(--hero-supporting)' }}
          >
            Less coordinating. More looking forward to it.
          </p>
        </div>
        <div
          className={`hero-auth-panel${authOpen ? ' is-open' : ''}`}
          aria-hidden={!authOpen}
          ref={authPanelRef}
        >
          {onAuthModeChange && onCloseAuth && (
            <AuthForm
              mode={authMode === 'signup' ? 'register' : 'login'}
              embedded
              open={authOpen}
              onModeChange={(mode: AuthMode) => onAuthModeChange(mode === 'register' ? 'signup' : 'login')}
              onClose={onCloseAuth}
            />
          )}
        </div>
      </div>
      <div className="hero-carousel-illustration mx-auto w-full max-w-xl lg:max-w-none">
        <TravelIllustration slide={slide} />
      </div>
    </div>
  )
}

interface HeroCarouselProps {
  ctaHref: string
  ctaLabel: string
  showCta?: boolean
  authMode?: 'idle' | 'login' | 'signup'
  onAuthModeChange?: (mode: 'login' | 'signup') => void
  onCloseAuth?: () => void
  onCtaClick?: (trigger: HTMLButtonElement) => void
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

export function HeroCarousel({
  ctaHref,
  ctaLabel,
  showCta = true,
  authMode = 'idle',
  onAuthModeChange,
  onCloseAuth,
  onCtaClick,
}: HeroCarouselProps) {
  const { activeThemeIndex, setActiveThemeIndex } = useAppTheme()
  const [autoplayReset, setAutoplayReset] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const touchStartX = useRef<number | null>(null)
  const isPaused = authMode !== 'idle' || isHovered || hasFocus || reducedMotion
  const activeIndex = slides.findIndex((slide) => slide.themeIndex === activeThemeIndex)
  const activeSlide = slides[activeIndex]

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    mediaQuery.addEventListener?.('change', updatePreference)

    return () => mediaQuery.removeEventListener?.('change', updatePreference)
  }, [])

  useEffect(() => {
    if (isPaused) return

    const intervalId = window.setInterval(() => {
      setActiveThemeIndex((themeIndex) => {
        const currentIndex = slides.findIndex((slide) => slide.themeIndex === themeIndex)
        return slides[(currentIndex + 1) % slides.length].themeIndex
      })
    }, 3000)

    return () => window.clearInterval(intervalId)
  }, [activeIndex, autoplayReset, isPaused, setActiveThemeIndex])

  const goToSlide = (index: number) => {
    setActiveThemeIndex(slides[(index + slides.length) % slides.length].themeIndex)
    setAutoplayReset((reset) => reset + 1)
  }

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false)
  }

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    if (authMode !== 'idle') return
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (authMode !== 'idle') {
      touchStartX.current = null
      return
    }

    const startX = touchStartX.current
    const endX = event.changedTouches[0]?.clientX
    touchStartX.current = null

    if (startX === null || endX === undefined || Math.abs(startX - endX) < 50) return
    goToSlide(activeIndex + (startX > endX ? 1 : -1))
  }

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Trip inspiration"
      aria-live={isPaused ? 'polite' : 'off'}
      style={activeSlide.themeStyle as HeroThemeStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={handleBlur}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="hero-carousel-theme min-h-screen"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative min-h-[58rem] pt-16 sm:min-h-[54rem] md:min-h-[46rem] lg:min-h-[40rem]">
          <div className="py-0 lg:px-14">
            <HeroSlide
              key={activeSlide.illustration}
              slide={activeSlide}
              index={activeIndex}
              ctaHref={ctaHref}
              ctaLabel={ctaLabel}
              showCta={showCta}
              reducedMotion={reducedMotion}
              authMode={authMode}
              onAuthModeChange={onAuthModeChange}
              onCloseAuth={onCloseAuth}
              onCtaClick={onCtaClick}
            />
          </div>
          {authMode === 'idle' && (
            <>
              <div className="pointer-events-none absolute inset-y-0 left-0 right-0 hidden items-center justify-between lg:flex">
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => goToSlide(activeIndex - 1)}
                  className="hero-carousel-arrow hero-carousel-previous pointer-events-auto relative -left-6 grid h-11 w-11 place-items-center rounded-full bg-transparent transition 2xl:-left-24"
                  style={{
                    color: 'var(--hero-accent)',
                  }}
                >
                  <ArrowLeft aria-hidden="true" size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => goToSlide(activeIndex + 1)}
                  className="hero-carousel-arrow pointer-events-auto relative left-[30px] grid h-11 w-11 place-items-center rounded-full bg-transparent transition"
                  style={{
                    color: 'var(--hero-accent)',
                  }}
                >
                  <ArrowRight aria-hidden="true" size={20} />
                </button>
              </div>
              <div className="absolute inset-x-0 bottom-[-72px] flex items-center justify-center gap-3">
                {slides.map((slide, index) => (
                  <button
                    key={slide.illustration}
                    type="button"
                    aria-label={`Go to slide ${index + 1}: ${slide.title} ${slide.accentTitle}`}
                    aria-pressed={index === activeIndex}
                    onClick={() => goToSlide(index)}
                    className={`hero-carousel-dot h-1.5 scale-[1.3] rounded-full transition-all${index === activeIndex ? ' w-4' : ' w-1.5'}`}
                    style={{
                      backgroundColor: 'var(--hero-accent)',
                      opacity: index === activeIndex ? 1 : 0.36,
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}