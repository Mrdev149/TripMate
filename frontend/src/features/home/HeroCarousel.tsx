import { ArrowLeft, ArrowRight, MapPinned } from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
  type TouchEvent,
} from 'react'
import { Link } from 'react-router-dom'

type HeroIllustration = 'beach' | 'mountains' | 'city' | 'countryside'

interface HeroSlideData {
  title: string
  accentTitle: string
  subtitle: string
  theme: string
  altText: string
  backgroundGradient: string
  accentColor: string
  secondaryAccentColor: string
  illustration: HeroIllustration
}

const slides: readonly HeroSlideData[] = [
  {
    title: 'Plan the trip.',
    accentTitle: 'Keep the good parts.',
    subtitle:
      'Plan together, split expenses fairly, and keep every detail in one place—from the first idea to the journey home.',
    theme: 'Beach days',
    altText: 'A bright day at the coast with rolling blue waves and a sailboat.',
    backgroundGradient: 'linear-gradient(135deg, #eaf0ff 0%, #fff8ec 100%)',
    accentColor: '#2457d6',
    secondaryAccentColor: '#f0b968',
    illustration: 'beach',
  },
  {
    title: 'Chase the view.',
    accentTitle: 'Find your next favorite.',
    subtitle: 'Make room for mountain trails, snowy peaks, and the stories your friends will retell.',
    theme: 'Mountain escapes',
    altText: 'Snowy mountain peaks rising behind a forest of evergreen pine trees.',
    backgroundGradient: 'linear-gradient(135deg, #eaf4ff 0%, #f5fbff 100%)',
    accentColor: '#527ca8',
    secondaryAccentColor: '#9ab8cd',
    illustration: 'mountains',
  },
  {
    title: 'Explore every street.',
    accentTitle: 'Find your own rhythm.',
    subtitle: 'Keep your shared itinerary close, from the must-see sights to the little hidden gems.',
    theme: 'City breaks',
    altText: 'A glowing city skyline at dusk beneath a deep blue evening sky.',
    backgroundGradient: 'linear-gradient(135deg, #e9eaff 0%, #f4edff 100%)',
    accentColor: '#66559b',
    secondaryAccentColor: '#f3bd75',
    illustration: 'city',
  },
  {
    title: 'Take the long way.',
    accentTitle: 'Make it worth the miles.',
    subtitle: 'Map out a road trip with friends and split the shared costs fairly along the way.',
    theme: 'Open-road trips',
    altText: 'A winding road crossing green hills beside a calm blue lake.',
    backgroundGradient: 'linear-gradient(135deg, #eaf7ed 0%, #e8f5fb 100%)',
    accentColor: '#477c5e',
    secondaryAccentColor: '#63a6bd',
    illustration: 'countryside',
  },
]

interface HeroSlideProps {
  slide: HeroSlideData
  index: number
  ctaHref: string
  ctaLabel: string
  showCta: boolean
  reducedMotion: boolean
}

function TravelIllustration({ slide }: { slide: HeroSlideData }) {
  let scene: ReactNode

  switch (slide.illustration) {
    case 'beach':
      scene = (
        <>
          <circle cx="462" cy="132" r="53" fill="#ffffff" />
          <path d="M30 246c70-35 132 27 202-2s132-18 205 4 120-7 173-29v257H30z" fill="#dce7ff" />
          <path d="M30 304c71-27 128 25 201 1s137-24 211 1 118-2 168-21v192H30z" fill={slide.accentColor} />
          <path d="M30 371c71-25 128 25 201 3s137-22 211 2 118-1 168-19v120H30z" fill="#173fa8" />
          <path d="M30 402c83-15 148 31 230 13 83-18 140-16 216 4 51 13 91 5 134-4v61H30z" fill="#f5f7fb" />
          <path d="M343 293h3v104h-3z" fill="#152235" />
          <path d="M341 296 279 375h62z" fill="#ffffff" />
          <path d="M350 313 402 375h-52z" fill="#eaf0ff" />
          <path d="M279 378h125c-8 17-28 27-62 27s-54-10-63-27z" fill="#152235" />
          <path d="M100 210c27-32 58-43 92-31-25 1-44 13-59 35 22-20 47-27 75-20-24 4-43 17-56 38 22-14 44-16 68-6-38 4-66 26-83 66h-21c-1-34-7-61-16-82z" fill={slide.accentColor} />
          <path d="M121 283c17-8 31-8 43 0 12-8 26-8 43 0m247 69c30-13 58-12 84 2m-30 31c24-9 47-8 68 2" fill="none" stroke="#ffffff" strokeLinecap="round" strokeWidth="6" />
          <path d="M454 217c19-20 39-25 62-14-17 1-30 9-41 24 16-11 32-13 50-5-15 4-27 13-36 27 14-7 28-7 43 0-25 1-44 14-57 37h-14c-1-27-3-50-7-69z" fill={slide.accentColor} />
        </>
      )
      break
    case 'mountains':
      scene = (
        <>
          <circle cx="476" cy="112" r="42" fill="#ffffff" />
          <path d="m30 339 161-202 95 120 108-162 216 244v137H30z" fill="#9ab8cd" />
          <path d="m191 137 47 60-33-10-15 20-16-17-28 7zm203-42 57 70-40-15-17 20-18-20-40 15z" fill="#ffffff" />
          <path d="m30 357 169-148 107 113 98-105 206 151v107H30z" fill="#527ca8" />
          <path d="M30 390c98-33 164 5 251-17 95-24 182-17 329 35v67H30z" fill="#e8f3fa" />
          <g fill="#244c43">
            <path d="m91 366 28-60 28 60h-15l23 38H82l23-38zm74 12 23-51 24 51h-13l18 31h-56l18-31z" />
            <path d="m472 354 27-58 28 58h-15l22 37h-70l22-37zm73 22 22-48 23 48h-13l18 30h-55l18-30z" />
          </g>
          <path d="M30 433c102-21 169 19 259 3s187-13 321 14" fill="none" stroke={slide.secondaryAccentColor} strokeLinecap="round" strokeWidth="7" />
        </>
      )
      break
    case 'city':
      scene = (
        <>
          <circle cx="476" cy="125" r="48" fill="#f3bd75" />
          <path d="M30 250c91-75 151-50 237-93 86-44 179-41 343 1v318H30z" fill="#495681" />
          <path d="M30 330h88V228h41v-54h68v156h41V208h81v-75h72v177h40v-94h69v-66h80v296H30z" fill="#283856" />
          <path d="M30 361h88v-63h41v-55h68v118h41V245h81v-48h72v164h40v-82h69v-59h80v196H30z" fill="#172940" />
          <g fill="#f3bd75">
            <path d="M130 191h15v16h-15zm0 30h15v16h-15zm29-35h15v16h-15zm0 30h15v16h-15zm78 5h16v16h-16zm0 31h16v16h-16zm44 8h16v16h-16zm0 31h16v16h-16zm93-90h17v18h-17zm0 35h17v18h-17zm0 35h17v18h-17zm112 29h16v16h-16zm0 31h16v16h-16zm78-91h16v16h-16zm0 31h16v16h-16z" />
          </g>
          <path d="M30 411h580" stroke={slide.accentColor} strokeLinecap="round" strokeWidth="8" />
          <path d="M30 446h580" stroke="#f3bd75" strokeLinecap="round" strokeWidth="4" opacity=".8" />
        </>
      )
      break
    case 'countryside':
      scene = (
        <>
          <circle cx="482" cy="111" r="45" fill="#fff4d8" />
          <path d="M30 236c80-45 155-37 234 0 79 37 126 36 201-5 50-27 99-21 145-3v248H30z" fill="#8ac0ad" />
          <path d="M30 301c98-59 166-34 247 13 74 42 150 35 225-9 44-25 86-21 108-14v185H30z" fill="#629b82" />
          <path d="M30 365c109-31 185 18 261 23 92 6 169-51 319-21v109H30z" fill="#477c5e" />
          <path d="M255 476c42-68 86-91 133-120 36-22 60-57 77-103 10-28 34-48 73-64-24 30-28 57-16 80 14 29 45 45 88 49v158z" fill="#397da0" />
          <path d="M313 476c34-51 76-75 119-103 34-22 56-55 71-91 13-31 39-51 76-62-23 27-28 53-18 77 13 30 43 50 89 60" fill="none" stroke="#f4f0dc" strokeLinecap="round" strokeWidth="46" />
          <path d="M315 476c35-49 77-72 120-100 33-22 56-55 71-91 13-31 39-51 75-62" fill="none" stroke={slide.secondaryAccentColor} strokeLinecap="round" strokeWidth="4" strokeDasharray="12 14" />
          <path d="M62 352c22-14 45-14 68 0m-52 29c17-11 34-11 51 0m445-58c18-12 38-12 57 0" fill="none" stroke="#d7ead8" strokeLinecap="round" strokeWidth="7" />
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

function HeroSlide({ slide, index, ctaHref, ctaLabel, showCta, reducedMotion }: HeroSlideProps) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${slides.length}: ${slide.title} ${slide.accentTitle}`}
      className={`grid items-center gap-8 py-12 md:grid-cols-2 md:gap-10 lg:gap-16 lg:py-14${reducedMotion ? '' : ' hero-carousel-fade'}`}
    >
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand">
          <MapPinned aria-hidden="true" size={16} />
          {slide.theme}
        </p>
        <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
          {slide.title} <span className="text-brand">{slide.accentTitle}</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">{slide.subtitle}</p>
        {showCta && (
          <Link
            to={ctaHref}
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-base font-semibold text-white transition hover:bg-brand-dark"
          >
            {ctaLabel}
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        )}
        <p className="mt-4 text-sm text-slate-500">Less coordinating. More looking forward to it.</p>
      </div>
      <div
        className="mx-auto w-full max-w-xl rounded-[2.75rem] p-1 lg:max-w-none"
        style={{ background: slide.backgroundGradient }}
      >
        <TravelIllustration slide={slide} />
      </div>
    </div>
  )
}

interface HeroCarouselProps {
  ctaHref: string
  ctaLabel: string
  showCta?: boolean
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

export function HeroCarousel({ ctaHref, ctaLabel, showCta = true }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [autoplayReset, setAutoplayReset] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const touchStartX = useRef<number | null>(null)
  const isPaused = isHovered || hasFocus || reducedMotion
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
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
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
      className="bg-gradient-to-br from-white via-brand-soft/40 to-sky-50"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative min-h-[58rem] sm:min-h-[54rem] md:min-h-[46rem] lg:min-h-[40rem]">
          <div className="py-0 lg:px-14">
            <HeroSlide
              key={activeSlide.illustration}
              slide={activeSlide}
              index={activeIndex}
              ctaHref={ctaHref}
              ctaLabel={ctaLabel}
              showCta={showCta}
              reducedMotion={reducedMotion}
            />
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 right-0 hidden items-center justify-between lg:flex">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => goToSlide(activeIndex - 1)}
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-ink shadow-md transition hover:bg-brand-soft"
            >
              <ArrowLeft aria-hidden="true" size={20} />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => goToSlide(activeIndex + 1)}
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-ink shadow-md transition hover:bg-brand-soft"
            >
              <ArrowRight aria-hidden="true" size={20} />
            </button>
          </div>
          <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3">
            {slides.map((slide, index) => (
              <button
                key={slide.illustration}
                type="button"
                aria-label={`Go to slide ${index + 1}: ${slide.title} ${slide.accentTitle}`}
                aria-pressed={index === activeIndex}
                onClick={() => goToSlide(index)}
                className={`h-3 rounded-full transition-all${index === activeIndex ? ' w-8 bg-brand' : ' w-3 bg-slate-300 hover:bg-slate-400'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}