import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type TouchEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { AuthForm, type AuthMode } from '../auth/AuthPage'

type HeroPhoto = 'friendss' | 'expenses' | 'traveler' | 'planning'

interface HeroSlideData {
  eyebrow: string
  title: string
  accentTitle: string
  subtitle: string
  altText: string
  image: HeroPhoto
}

const slides: readonly HeroSlideData[] = [
  {
    eyebrow: 'Group Trip Planner',
    title: 'Bring everyone along.',
    accentTitle: 'One trip, all together.',
    subtitle:
      'Invite friends by email to join your trip, share ideas, and keep everyone connected from the first plan to the last stop.',
    altText: 'Friends sitting together with their arms around one another while enjoying a view.',
    image: 'friendss',
  },
  {
    eyebrow: 'Expense Tracker',
    title: 'Keep costs clear.',
    accentTitle: 'Split with confidence.',
    subtitle:
      'Track shared expenses, see who owes what, and split costs fairly so everyone can focus on the trip.',
    altText: 'A calculator and tax papers being used to review expenses.',
    image: 'expenses',
  },
  {
    eyebrow: 'Group Travel Platform',
    title: 'TripMate makes it easy.',
    accentTitle: 'Better trips, together.',
    subtitle:
      'Bring your people and plans together, keeping every trip detail in one place from the first idea to the journey home.',
    altText: 'Travel maps, a camera, and a backpack laid out for a trip.',
    image: 'traveler',
  },
  {
    eyebrow: 'Smart Itinerary Planner',
    title: 'A plan for every day.',
    accentTitle: 'Room for detours.',
    subtitle:
      'Build a shared itinerary with times, places, and notes, so everyone knows what’s next and can enjoy the day.',
    altText: 'A pen making notes in a notebook for trip planning.',
    image: 'planning',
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

function HeroPhoto({ slide }: { slide: HeroSlideData }) {
  return (
    <img
      src={`/images/hero/${slide.image}.png`}
      alt={slide.altText}
      className="h-full w-full object-cover"
      decoding="async"
    />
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
          <p className="hero-carousel-eyebrow brand-logo mb-5 inline-flex rounded-full px-3 py-1.5 text-sm font-semibold">
            {slide.eyebrow}
          </p>
          <h1
            className="hero-carousel-heading text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-5xl"
            style={{ color: '#000000' }}
          >
            {slide.title} <span>{slide.accentTitle}</span>
          </h1>
          <p
            className="mt-5 max-w-xl text-lg leading-8"
            style={{ color: 'var(--hero-slide-supporting)' }}
          >
            {slide.subtitle}
          </p>
          {showCta &&
            (onCtaClick ? (
              <button
                type="button"
                onClick={(event) => onCtaClick(event.currentTarget)}
                tabIndex={authOpen ? -1 : undefined}
                className="hero-carousel-cta mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold"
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
                className="hero-carousel-cta mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold"
                style={{
                  backgroundColor: 'var(--hero-accent)',
                  color: 'var(--hero-button-text)',
                }}
              >
                {ctaLabel}
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            ))}
          <p className="mt-4 text-sm" style={{ color: 'var(--hero-slide-supporting)' }}>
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
              onModeChange={(mode: AuthMode) =>
                onAuthModeChange(mode === 'register' ? 'signup' : 'login')
              }
              onClose={onCloseAuth}
            />
          )}
        </div>
      </div>
      <div className="hero-carousel-photo mx-auto w-full max-w-xl lg:max-w-none">
        <HeroPhoto slide={slide} />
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
  const [activeIndex, setActiveIndex] = useState(0)
  const [autoplayReset, setAutoplayReset] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const touchStartX = useRef<number | null>(null)
  const isPaused = authMode !== 'idle' || isHovered || hasFocus || reducedMotion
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
      setActiveIndex((index) => (index + 1) % slides.length)
    }, 3000)

    return () => window.clearInterval(intervalId)
  }, [activeIndex, autoplayReset, isPaused])

  const goToSlide = (index: number) => {
    setActiveIndex((index + slides.length) % slides.length)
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
              key={activeSlide.image}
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
                    key={slide.image}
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
