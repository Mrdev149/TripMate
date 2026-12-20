import { Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { HomeNavigation } from './HomePage'

export function PublicInfoPage({
  title,
  description,
  children,
  variant = 'default',
}: {
  title: string
  description: string
  children: ReactNode
  variant?: 'default' | 'about'
}) {
  const isAboutPage = variant === 'about'

  return (
    <div className={`${isAboutPage ? 'about-page-layout' : ''} min-h-screen bg-white text-ink`}>
      <HomeNavigation authLinks />
      {isAboutPage ? (
        <main className="about-page">
          <div className="about-page-container">
            <header className="about-page-banner">
              <svg
                aria-hidden="true"
                className="about-page-contours"
                viewBox="0 0 1200 220"
                preserveAspectRatio="none"
              >
                <g fill="none" stroke="currentColor" strokeWidth="1.2">
                  <path d="M-30 8C50 12 33 42 91 55s22 40-28 62-42 52 13 67 34 29-8 49" />
                  <path d="M-22-12C65-5 53 28 108 41s27 44-23 66-43 53 14 69 37 31-4 51" />
                  <path d="M-15-32C79-23 73 13 126 27s31 48-18 71-43 54 16 70 40 32 0 53" />
                  <path d="M1230 10c-80 4-63 34-121 47s-22 40 28 62 42 52-13 67-34 29 8 49" />
                  <path d="M1222-10c-87 7-75 40-130 53s-27 44 23 66 43 53-14 69-37 31 4 51" />
                  <path d="M1215-30c-94 9-88 45-141 59s-31 48 18 71 43 54-16 70-40 32 0 53" />
                </g>
              </svg>
              <div className="about-page-banner-copy">
                <p className="about-page-eyebrow">
                  <Sparkles aria-hidden="true" size={15} />
                  Our story
                </p>
                <h1>About us</h1>
              </div>
            </header>
            <section className="about-page-content">
              <h2>
                {title}
                <Sparkles aria-hidden="true" className="about-page-heading-mark" size={25} />
              </h2>
              <p className="about-page-description">{description}</p>
              <div className="about-page-copy">{children}</div>
            </section>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">TripMate</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
          <p className="mt-4 text-lg leading-8 text-slate-600">{description}</p>
          <div className="mt-8 leading-7 text-slate-600">{children}</div>
        </main>
      )}
      <footer
        className={
          isAboutPage
            ? 'about-page-footer'
            : 'bg-white px-4 py-6 text-center text-sm text-slate-500'
        }
      >
        <p>© {new Date().getFullYear()} TripMate. Made for the trips worth remembering.</p>
      </footer>
    </div>
  )
}
