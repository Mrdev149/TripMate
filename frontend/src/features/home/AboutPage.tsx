import { PublicInfoPage } from './PublicInfoPage'

export function AboutPage() {
  return (
    <PublicInfoPage
      title="About TripMate"
      description="Plan group trips together without the hassle."
      variant="about"
    >
      <p>
        TripMate brings group trip planning into one shared space. Invite friends, organize daily
        plans, track shared expenses, and keep important travel details together so everyone can
        stay in sync from the first idea to the last stop.
      </p>
      <p>
        From the first brainstorm to the final itinerary, TripMate helps your group coordinate dates,
        activities, and costs in one place—so you can spend less time juggling details and more time
        enjoying the trip.
      </p>
    </PublicInfoPage>
  )
}