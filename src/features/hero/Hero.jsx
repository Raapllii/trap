import React from 'react'
import { ArrowRight } from 'lucide-react'
import { slides } from '../../data/catalog.js'
// Resolve against the page before the external CSS in /assets/ consumes --photo.
function heroPhoto(index) {
  const url = new URL(slides[index].file, document.baseURI)
  return { '--photo': 'url("' + url.href + '")' }
}

function DropWord() {
  return (
    <b className="dropWord">
      DROP
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <mask id="wordInk" maskContentUnits="objectBoundingBox">
            <g
              transform="scale(.003333333 .00625)"
              fill="none"
              stroke="white"
              strokeWidth="38"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path pathLength="1" d="M20 141V19H39Q60 19 60 46V117Q60 137 38 137H20" />
              <path pathLength="1" d="M96 141V19H119Q137 19 137 49T111 77Q137 77 137 100V141" />
              <path
                pathLength="1"
                d="M186 20Q166 20 166 48V112Q166 139 186 139T207 112V48Q207 20 186 20"
              />
              <path pathLength="1" d="M240 141V19H265Q282 19 282 56T258 93H240" />
            </g>
          </mask>
        </defs>
      </svg>
    </b>
  )
}
function DropNumber({ slide }) {
  const strokes = [
    'M57 21 L75 12 V95',
    'M59 32 Q57 10 75 11 C104 11 82 52 70 63 L59 89 H98',
    'M59 27 Q59 11 75 11 C98 11 94 48 73 49 C96 49 99 90 75 90 Q57 90 58 73',
  ]
  return (
    <svg className="digits" viewBox="0 0 100 100" aria-label={'0' + (slide + 1)}>
      <mask id="write" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <path
          pathLength="1"
          d="M24 11 Q11 11 11 26 V74 Q11 89 24 89 Q41 89 41 74 V26 Q41 11 24 11"
        />
        <path pathLength="1" d={strokes[slide]} />
      </mask>
      <text x="0" y="93" textLength="96" lengthAdjust="spacingAndGlyphs" mask="url(#write)">
        0{slide + 1}
      </text>
    </svg>
  )
}
function ControlIcon({ back = false }) {
  return (
    <svg
      className="controlIcon"
      viewBox="0 0 46 46"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle
        cx="23"
        cy="23"
        r="22.45"
        pathLength="1"
        transform="rotate(-90 23 23)"
        style={{ strokeWidth: 1 }}
      />
      <g
        transform={back ? 'rotate(180 23 23)' : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path pathLength="1" d="M15 23H31" />
        <path pathLength="1" d="M24 16L31 23 24 30" />
      </g>
    </svg>
  )
}
const tickerLine = 'EXCLUSIVE DESIGNS ✦ CUSTOM REWORKED ✦ ONE OF ONE ✦ TRAP STUDIO ✦ '
function Ticker({ intro }) {
  const ref = React.useRef(null)
  React.useLayoutEffect(() => {
    if (intro !== 'drawing') return
    const width = ref.current.clientWidth
    const letters = Array.from(ref.current.querySelectorAll('span'))
    const positions = letters.map((el) => el.getBoundingClientRect().left)
    letters.forEach((el, i) =>
      el.style.setProperty('--at', Math.min(640, (640 * (positions[i] + 8)) / width) + 'ms'),
    )
  }, [intro])
  return (
    <div ref={ref} className="ticker" data-intro={intro}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} aria-hidden={i !== 0}>
          {intro ? Array.from(tickerLine, (c, j) => <span key={j}>{c}</span>) : tickerLine}
        </div>
      ))}
    </div>
  )
}
export function Hero({ slide, intro, setIntro, rolling, previous, phase, manualSlide }) {
  return (
    <>
      <section id="drop" className={intro || undefined}>
        {previous !== null && (
          <div
            key={previous}
            className="photo"
            style={heroPhoto(previous)}
          />
        )}
        <div
          key={slide}
          onAnimationEnd={() => setIntro(null)}
          className={'photo' + (previous !== null || intro === 'drawing' ? ' paint' : '')}
          style={heroPhoto(slide)}
        />
        <div className={'copy' + phase}>
          <small>
            <i />
            <span className="studioText">
              {'TRAP STUDIO   /   COLLECTION '}
              <span className="studioNumber">{String(slide + 1).padStart(3, '0')}</span>
            </span>
          </small>
          <h1 className={rolling ? 'rollback' : ''}>
            <DropWord />{' '}
            <span>
              <DropNumber slide={slide} />
              <svg className="ring" viewBox="0 0 180 170">
                <path
                  pathLength="1"
                  d="M157 14C104 -11 -8 58 6 123S195 122 172 41C155 -13 35 26 7 103M150 10C87 2 -8 84 13 132Q39 176 141 124"
                />
              </svg>
            </span>
          </h1>
          <p>Exclusive 1 of 1 T-shirt designs.</p>
          <a className="cta" href="#collection">
            Shop the drop <ArrowRight />
          </a>
        </div>
        <div className={'controls' + phase}>
          <small className="slideCount">
            0{slide + 1} / 0{slides.length}
          </small>
          <button aria-label="Previous" onClick={() => manualSlide(-1)}>
            <ControlIcon back />
          </button>
          <button aria-label="Next" onClick={() => manualSlide(1)}>
            <ControlIcon />
          </button>
        </div>
      </section>
      <Ticker intro={intro} />
    </>
  )
}
