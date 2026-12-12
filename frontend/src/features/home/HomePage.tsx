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
import { useState } from 'react'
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
    description: 'Build a shared itinerary with activities, times, places, and notes for every day.',
  },
  {
    icon: <WalletCards aria-hidden="true" size={21} />,
    title: 'Keep costs clear',
    description: 'Track shared expenses, see who owes what, and make settling up simpler.',
  },
  {
    icon: <FileText aria-hidden="true" size={21} />,
    title: 'Keep details together',
    description: 'Store tickets, confirmations, and other trip documents where everyone can find them.',
  },
]

function HomeNavigation() {
  const { user, loading } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="app-theme-header sticky top-0 z-30 border-b backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="home-theme-transition flex shrink-0 items-center gap-2 rounded-lg font-bold"
          style={{ color: 'var(--hero-nav-foreground)' }}
          onClick={closeMenu}
        >
          <span
            className="home-theme-transition grid h-9 w-9 place-items-center rounded-xl"
            style={{
              backgroundColor: 'var(--hero-accent)',
              color: 'var(--hero-button-text)',
            }}
          >
            <Compass aria-hidden="true" size={18} />
          </span>
          TripMate
        </Link>

        {!loading && (
          <>
            <nav aria-label="Main navigation" className="hidden items-center gap-3 md:flex">
              {user ? (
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
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-xl px-4 py-2 text-sm font-semibold text-ink transition hover:bg-slate-100"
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
              )}
            </nav>

            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="home-mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 md:hidden"
            >
              {menuOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
            </button>
          </>
        )}
      </div>

      {!loading && (
        <nav
          id="home-mobile-navigation"
          aria-label="Mobile navigation"
          className={`app-theme-header ${menuOpen ? 'flex' : 'hidden'} flex-col gap-1 border-t px-4 py-3 md:hidden`}
        >
          {user ? (
            <Link
              to="/trips"
              onClick={closeMenu}
              className="home-theme-link home-theme-transition rounded-lg px-3 py-2 text-sm font-semibold"
              style={{ color: 'var(--hero-nav-accent)' }}
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="home-theme-link home-theme-transition rounded-lg px-3 py-2 text-sm font-semibold"
                style={{ color: 'var(--hero-nav-accent)' }}
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  )
}

function Hero() {
  const { user, loading } = useAuth()

  return (
    <HeroCarousel
      ctaHref={user ? '/trips' : '/register'}
      ctaLabel={user ? 'Go to your trips' : 'Get started'}
      showCta={!loading}
    />
  )
}

function Features() {
  return (
    <section aria-labelledby="features-heading" className="app-theme-surface py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">A smoother way to go</p>
          <h2 id="features-heading" className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Everything for the trip, all together
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Keep the plan clear for the whole group, so everyone can focus on the moments that matter.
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

function ClosingCallToAction() {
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
      {!loading && (
        <Link
          to={user ? '/trips' : '/register'}
          className="home-theme-button home-theme-transition mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--hero-cta-button-background)',
            color: 'var(--hero-cta-button-foreground)',
          }}
        >
          {user ? 'Open your dashboard' : 'Sign up for TripMate'}
          <ArrowRight aria-hidden="true" size={17} />
        </Link>
      )}
    </section>
  )
}

export function HomePage() {
  return (
    <div className="home-page-theme min-h-screen text-ink">
      <HomeNavigation />
      <main>
        <Hero />
        <Features />
        <ClosingCallToAction />
      </main>
      <footer className="bg-white px-4 py-6 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} TripMate. Made for the trips worth remembering.</p>
      </footer>
    </div>
  )
}