import React from 'react'
export function NavIcon({ type }) {
  const size = type === 'arrow' ? 17 : 24
  return (
    <svg
      className="navInk"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === 'search' ? (
        <>
          <circle cx="10.5" cy="10.5" r="7.5" pathLength="1" transform="rotate(45 10.5 10.5)" />
          <path pathLength="1" d="M16 16L21 21" />
        </>
      ) : type === 'heart' ? (
        <path
          pathLength="1"
          d="M12 21C10 19 2 14 2 8.5C2 3 9 1 12 6C15 1 22 3 22 8.5C22 14 14 19 12 21Z"
        />
      ) : (
        <>
          <path pathLength="1" d="M5 19L19 5" />
          <path pathLength="1" d="M6 5H19V18" />
        </>
      )}
    </svg>
  )
}
export function NavText({ text, duration = 640 }) {
  return (
    <span className="navText">
      {Array.from(text, (letter, index) => (
        <span key={index} style={{ '--at': ((index + 1) * duration) / text.length + 'ms' }}>
          {letter}
        </span>
      ))}
    </span>
  )
}
export function Oval() {
  return (
    <svg className="navOval" aria-hidden="true" viewBox="0 0 120 40" preserveAspectRatio="none">
      <path
        pathLength="1"
        vectorEffect="non-scaling-stroke"
        d="M94 5C61 -4 0 8 3 23S107 43 117 19C124 -1 25 -2 5 19"
      />
    </svg>
  )
}
