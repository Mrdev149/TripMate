type ArtworkThemeName = 'mountains' | 'city' | 'countryside' | 'beach'

function Scene({ themeName }: { themeName: ArtworkThemeName }) {
  switch (themeName) {
    case 'mountains':
      return (
        <>
          <circle cx="450" cy="112" r="48" fill="#ffd166" opacity=".8" />
          <path d="M15 370 184 155l126 150 102-115 214 180z" fill="#68b9ad" />
          <path
            d="m112 246 72-91 55 65-42-14-20 23-22-12zM348 250l64-60 61 67-41-17-20 18-21-13z"
            fill="#fff4e8"
          />
          <path d="M0 375q160-45 320 5t320-5v105H0z" fill="#8acb87" />
          <path
            d="M78 413v-78m0 22-24-29m24 18 27-35m-27 56-27-12m27 3 28-17"
            fill="none"
            stroke="#176b55"
            strokeLinecap="round"
            strokeWidth="11"
          />
          <path
            d="M540 420v-88m0 34-28-34m28 22 31-37m-31 60-29-14m29 7 28-20"
            fill="none"
            stroke="#176b55"
            strokeLinecap="round"
            strokeWidth="12"
          />
        </>
      )
    case 'city':
      return (
        <>
          <circle cx="450" cy="116" r="46" fill="#ffe58a" opacity=".9" />
          {[70, 145, 225, 340, 500].map((x, index) => (
            <path key={x} d={`M${x} ${95 + index * 34}l7 7-7 7-7-7z`} fill="#fff4d1" opacity=".8" />
          ))}
          <path d="M0 385h640V242l-90-72-106 104-86-143-156 177-94-91-108 92z" fill="#564c8c" />
          <path d="M0 397h640V300l-98-82-80 94-88-87-126 114-92-64-156 102z" fill="#365f85" />
          <path
            d="M472 383v-92m0 25-27-35m27 21 29-39m-29 65-30-14m30 7 30-22M570 390v-72m0 21-22-28m22 18 23-31m-23 51-24-11m24 6 24-17"
            fill="none"
            stroke="#7bc395"
            strokeLinecap="round"
            strokeWidth="12"
          />
          <path d="M0 402q145-18 280 10t360-9v77H0z" fill="#77bd8d" />
        </>
      )
    case 'countryside':
      return (
        <>
          <circle cx="455" cy="112" r="44" fill="#ffdf7b" opacity=".9" />
          {[85, 145, 220, 302, 525].map((x, index) => (
            <circle key={x} cx={x} cy={105 + (index % 2) * 42} r="3" fill="#fff4c4" />
          ))}
          <path
            d="M0 345h75v-75h62v112h43V235h73v123h48V283h78v97h44V212h85v137h41v-78h31v-55h49v167H0z"
            fill="#56447c"
          />
          <path d="M0 376q155-36 320 4t320-7v107H0z" fill="#d97965" />
          <path
            d="M83 438v-94m0 33-28-35m28 21 29-38m-29 63-28-12m28 5 30-20M551 439v-92m0 31-27-33m27 19 29-37m-29 62-27-13m27 6 28-19"
            fill="none"
            stroke="#254f54"
            strokeLinecap="round"
            strokeWidth="11"
          />
          <path d="M355 396q24-62 48 0-24 34-48 0z" fill="#ffd166" opacity=".9" />
        </>
      )
    default:
      return (
        <>
          <circle cx="465" cy="115" r="53" fill="#ffcf4f" opacity=".9" />
          <path d="M0 347q138-82 280-3t360-22v158H0z" fill="#6db77c" />
          <path d="M0 396q177-66 328 8t312-18v94H0z" fill="#35a99d" />
          <path d="M0 425q141-38 270 3t370-9v61H0z" fill="#168887" />
          <path
            d="M76 440c42-86 74-145 149-198-33 42-49 76-56 107 42-53 89-79 148-85-59 31-96 68-120 116 38-31 76-46 124-44-57 18-99 54-126 104z"
            fill="#237a56"
          />
          <path
            d="M201 280c35-31 68-43 105-37-28 7-49 19-66 37 26-9 49-9 72 0-41 0-73 16-96 48z"
            fill="#ff7181"
          />
          <circle cx="218" cy="324" r="11" fill="#ffd166" />
          <circle cx="585" cy="356" r="14" fill="#ff7181" />
          <circle cx="607" cy="376" r="11" fill="#ffd166" />
        </>
      )
  }
}

export function AppThemeArtwork() {
  const themeName: ArtworkThemeName = 'countryside'

  return (
    <svg
      aria-hidden="true"
      className="app-theme-artwork"
      data-app-theme-artwork={themeName}
      focusable="false"
      viewBox="0 0 640 480"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g key={themeName} className="app-theme-artwork-scene">
        <Scene themeName={themeName} />
      </g>
    </svg>
  )
}
