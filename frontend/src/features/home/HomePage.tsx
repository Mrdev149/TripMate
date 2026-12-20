import {
  ArrowRight,
  CalendarDays,
  Compass,
  FileText,
  Menu,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { Card } from '../../components/ui'
import { HeroCarousel } from './HeroCarousel'

const features = [
  {
    icon: <UsersRound aria-hidden="true" size={21} />,
    title: 'Make it a team trip',
    description: 'Bring everyone into one shared plan and invite friends to join the trip.',
  },
  {
    icon: <CalendarDays aria-hidden="true" size={21} />,
    title: 'Shape each day',
    description:
      'Build a shared itinerary with activities, times, places, and notes for every day.',
  },
  {
    icon: <WalletCards aria-hidden="true" size={21} />,
    title: 'Keep costs clear',
    description: 'Track shared expenses, see who owes what, and make settling up simpler.',
  },
  {
    icon: <FileText aria-hidden="true" size={21} />,
    title: 'Keep details together',
    description:
      'Store tickets, confirmations, and other trip documents where everyone can find them.',
  },
]

type HeroAuthMode = 'idle' | 'login' | 'signup'

export function HomeNavigation({
  authMode,
  onOpenAuth,
  authLinks = false,
  appNavigation,
  appActions,
  appMobileActions,
  overlay = false,
}: {
  authMode?: HeroAuthMode
  onOpenAuth?: (mode: Exclude<HeroAuthMode, 'idle'>, trigger: HTMLButtonElement) => void
  authLinks?: boolean
  appNavigation?: (closeMenu: () => void) => ReactNode
  appActions?: ReactNode
  appMobileActions?: (closeMenu: () => void) => ReactNode
  overlay?: boolean
}) {
  const { user, loading } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [showAuthActions, setShowAuthActions] = useState(true)
  const mobileAuthTrigger = useRef<HTMLButtonElement | null>(null)
  const activeAuthMode = authMode ?? 'idle'
  const authOpen = activeAuthMode !== 'idle'
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!authOpen) {
      setShowAuthActions(true)
      if (mobileAuthTrigger.current) {
        setMenuOpen(true)
        mobileAuthTrigger.current = null
      }
      return
    }

    const timeoutId = window.setTimeout(() => {
      setShowAuthActions(false)
      if (mobileAuthTrigger.current) setMenuOpen(false)
    }, 550)
    return () => window.clearTimeout(timeoutId)
  }, [authOpen])

  return (
    <header
      className={`home-theme-navigation sticky top-0 z-30 border-b-0${overlay ? ' -mb-16' : ''}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="home-navigation-brand home-theme-transition flex shrink-0 items-center gap-2 rounded-lg font-bold"
          style={{ color: 'var(--hero-nav-foreground)' }}
          onClick={closeMenu}
        >
          <span
            className="home-navigation-brand-mark home-theme-transition grid h-9 w-9 place-items-center rounded-xl"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--hero-nav-foreground)',
            }}
          >
            <Compass aria-hidden="true" size={22} />
          </span>
          <span className="brand-logo">TripMate</span>
        </Link>

        {!loading && (
          <>
            <nav
              aria-label="Main navigation"
              className="home-navigation-actions hidden items-center gap-3 md:flex"
            >
              <Link
                to="/about"
                className="home-navigation-link home-theme-transition rounded-xl px-4 py-2 text-sm font-semibold hover:bg-slate-100"
                style={{ color: 'var(--hero-nav-foreground)' }}
              >
                About us
              </Link>
              {appNavigation?.(closeMenu)}
              {user ? (
                appNavigation ? null : (
                  <Link
                    to="/trips"
                    className="home-theme-button home-theme-transition inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                    style={{
                      backgroundColor: 'var(--hero-accent)',
                      color: 'var(--hero-button-text)',
                    }}
                  >
                    Go to dashboard <ArrowRight aria-hidden="true" size={16} />
                  </Link>
                )
              ) : authLinks ? (
                <>
                  <Link
                    to="/login"
                    className="rounded-xl px-4 py-2 text-sm font-semibold transition hover:bg-slate-100"
                    style={{ color: 'var(--hero-nav-foreground)' }}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="home-theme-button home-theme-transition inline-flex min-h-10 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold"
                    style={{
                      backgroundColor: 'var(--hero-accent)',
                      color: 'var(--hero-button-text)',
                    }}
                  >
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={(event) => onOpenAuth?.('login', event.currentTarget)}
                    aria-hidden={activeAuthMode !== 'idle' || !showAuthActions}
                    tabIndex={activeAuthMode === 'idle' && showAuthActions ? 0 : -1}
                    className={`home-auth-action rounded-xl px-4 py-2 text-sm font-semibold transition hover:bg-slate-100${activeAuthMode !== 'idle' ? ' is-hiding' : ''}${!showAuthActions ? ' is-removed' : ''}`}
                    style={{ color: 'var(--hero-nav-foreground)' }}
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={(event) => onOpenAuth?.('signup', event.currentTarget)}
                    aria-hidden={activeAuthMode !== 'idle' || !showAuthActions}
                    tabIndex={activeAuthMode === 'idle' && showAuthActions ? 0 : -1}
                    className={`home-theme-button home-theme-transition home-auth-action inline-flex min-h-10 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold${activeAuthMode !== 'idle' ? ' is-hiding' : ''}${!showAuthActions ? ' is-removed' : ''}`}
                    style={{
                      backgroundColor: 'var(--hero-accent)',
                      color: 'var(--hero-button-text)',
                    }}
                  >
                    Sign up
                  </button>
                </>
              )}
            </nav>

            {appActions && <div className="flex items-center gap-2">{appActions}</div>}

            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="home-mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-xl transition hover:bg-slate-100 md:hidden"
              style={{ color: 'var(--hero-nav-foreground)' }}
            >
              {menuOpen ? (
                <X aria-hidden="true" size={20} />
              ) : (
                <Menu aria-hidden="true" size={20} />
              )}
            </button>
          </>
        )}
      </div>

      {!loading && (
        <nav
          id="home-mobile-navigation"
          aria-label="Mobile navigation"
          className={`app-theme-header home-navigation-mobile ${menuOpen ? 'flex' : 'hidden'} flex-col gap-1 border-t px-4 py-3 md:hidden`}
        >
          <Link
            to="/about"
            onClick={closeMenu}
            className="home-navigation-link home-theme-transition rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-slate-100"
            style={{ color: 'var(--hero-nav-foreground)' }}
          >
            About us
          </Link>
          {appNavigation?.(closeMenu)}
          {user ? (
            appNavigation ? null : (
              <Link
                to="/trips"
                onClick={closeMenu}
                className="home-theme-link home-theme-transition rounded-lg px-3 py-2 text-sm font-semibold"
                style={{ color: 'var(--hero-nav-foreground)' }}
              >
                Go to dashboard
              </Link>
            )
          ) : authLinks ? (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-slate-100"
                style={{ color: 'var(--hero-nav-foreground)' }}
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="home-theme-link home-theme-transition rounded-lg px-3 py-2 text-left text-sm font-semibold"
                style={{ color: 'var(--hero-nav-foreground)' }}
              >
                Sign up
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={(event) => {
                  mobileAuthTrigger.current = event.currentTarget
                  onOpenAuth?.('login', event.currentTarget)
                }}
                aria-hidden={activeAuthMode !== 'idle' || !showAuthActions}
                tabIndex={activeAuthMode === 'idle' && showAuthActions ? 0 : -1}
                className={`home-auth-action rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-slate-100${activeAuthMode !== 'idle' ? ' is-hiding' : ''}${!showAuthActions ? ' is-removed' : ''}`}
                style={{ color: 'var(--hero-nav-foreground)' }}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={(event) => {
                  mobileAuthTrigger.current = event.currentTarget
                  onOpenAuth?.('signup', event.currentTarget)
                }}
                aria-hidden={activeAuthMode !== 'idle' || !showAuthActions}
                tabIndex={activeAuthMode === 'idle' && showAuthActions ? 0 : -1}
                className={`home-theme-link home-theme-transition home-auth-action rounded-lg px-3 py-2 text-left text-sm font-semibold${activeAuthMode !== 'idle' ? ' is-hiding' : ''}${!showAuthActions ? ' is-removed' : ''}`}
                style={{ color: 'var(--hero-nav-foreground)' }}
              >
                Sign up
              </button>
            </>
          )}
          {appMobileActions?.(closeMenu)}
        </nav>
      )}
    </header>
  )
}

function Hero({
  authMode,
  onOpenAuth,
  onCloseAuth,
  onAuthModeChange,
}: {
  authMode: HeroAuthMode
  onOpenAuth: (mode: Exclude<HeroAuthMode, 'idle'>, trigger: HTMLButtonElement) => void
  onCloseAuth: () => void
  onAuthModeChange: (mode: 'login' | 'signup') => void
}) {
  const { user, loading } = useAuth()

  return (
    <HeroCarousel
      ctaHref={user ? '/trips' : '/register'}
      ctaLabel={user ? 'Go to your trips' : 'Get started'}
      showCta={!loading}
      authMode={authMode}
      onAuthModeChange={onAuthModeChange}
      onCloseAuth={onCloseAuth}
      onCtaClick={user ? undefined : (trigger) => onOpenAuth('signup', trigger)}
    />
  )
}

function Features() {
  return (
    <section
      aria-labelledby="features-heading"
      className="app-theme-surface pb-16 pt-20 sm:pb-20 sm:pt-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
            A smoother way to go
          </p>
          <h2
            id="features-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
          >
            Everything for the trip, all together
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Keep the plan clear for the whole group, so everyone can focus on the moments that
            matter.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="h-full p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                {feature.icon}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-ink">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
            </Card>
          ))}
        </div>
        <blockquote className="mx-auto mt-12 max-w-3xl rounded-2xl bg-canvas px-6 py-7 text-center sm:px-10">
          <p className="text-xl font-semibold leading-8 text-ink sm:text-2xl">
            “The best part of the journey is having everyone on the same page.”
          </p>
          <p className="mt-3 text-sm text-slate-500">A little more room for the unexpected.</p>
        </blockquote>
      </div>
    </section>
  )
}

function ClosingCallToAction({
  onOpenAuth,
}: {
  onOpenAuth: (mode: 'signup', trigger: HTMLButtonElement) => void
}) {
  const { user, loading } = useAuth()

  return (
    <section
      aria-labelledby="closing-heading"
      className="home-theme-cta px-4 py-14 text-center sm:px-6 sm:py-16"
      style={{ color: 'var(--hero-cta-foreground)' }}
    >
      <h2 id="closing-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
        Your next great trip starts here.
      </h2>
      <p
        className="mx-auto mt-3 max-w-xl leading-7"
        style={{ color: 'var(--hero-cta-supporting)' }}
      >
        Bring the group, the plans, and the little details together in TripMate.
      </p>
      {!loading &&
        (user ? (
          <Link
            to="/trips"
            className="home-theme-button home-theme-transition mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: 'var(--hero-cta-button-background)',
              color: 'var(--hero-cta-button-foreground)',
            }}
          >
            Open your dashboard
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
        ) : (
          <button
            type="button"
            onClick={(event) => onOpenAuth('signup', event.currentTarget)}
            className="home-theme-button home-theme-transition mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: 'var(--hero-cta-button-background)',
              color: 'var(--hero-cta-button-foreground)',
            }}
          >
            Sign up for TripMate
            <ArrowRight aria-hidden="true" size={17} />
          </button>
        ))}
    </section>
  )
}

export function HomePage({ initialAuthMode = 'idle' }: { initialAuthMode?: HeroAuthMode }) {
  const [authMode, setAuthMode] = useState<HeroAuthMode>(initialAuthMode)
  const authTrigger = useRef<HTMLButtonElement | null>(null)
  const previousAuthMode = useRef<HeroAuthMode>('idle')

  const openAuth = (mode: Exclude<HeroAuthMode, 'idle'>, trigger: HTMLButtonElement) => {
    authTrigger.current = trigger
    setAuthMode(mode)
  }

  const closeAuth = () => setAuthMode('idle')

  useEffect(() => {
    if (previousAuthMode.current !== 'idle' && authMode === 'idle') {
      window.setTimeout(() => authTrigger.current?.focus(), 0)
    }
    previousAuthMode.current = authMode
  }, [authMode])

  return (
    <div className="home-page-theme min-h-screen text-ink">
      <HomeNavigation authMode={authMode} onOpenAuth={openAuth} overlay />
      <main>
        <Hero
          authMode={authMode}
          onOpenAuth={openAuth}
          onCloseAuth={closeAuth}
          onAuthModeChange={(mode) => setAuthMode(mode)}
        />
        <Features />
        <ClosingCallToAction onOpenAuth={openAuth} />
      </main>
      <footer className="home-page-footer px-4 py-6 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} TripMate. Made for the trips worth remembering.</p>
      </footer>
    </div>
  )
}
