import React from 'react'

export function LogoSymbol({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <path
        d="M32 16 C26 10, 22 10, 16 16 C10 22, 10 26, 16 32"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M16 32 C22 38, 26 38, 32 32 C38 26, 38 22, 32 16"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
      <circle cx="24" cy="24" r="5" fill="currentColor" />
      <circle cx="34" cy="14" r="2.5" fill="currentColor" />
      <circle cx="14" cy="34" r="2.5" fill="currentColor" strokeOpacity="0.5" />
    </svg>
  )
}
