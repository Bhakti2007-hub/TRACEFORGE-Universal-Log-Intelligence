import React from 'react'

interface BrandMarkProps {
  className?: string
}

/**
 * Geometric SVG emblem for TRACEFORGE:
 * Three converging raw streams forged into one standardized central rail.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="1" width="34" height="34" rx="4" fill="#542635" stroke="#E65364" strokeWidth="1.5" />
    <path d="M7 10H14L18 18L14 26H7" stroke="#F5E9E5" strokeWidth="2" strokeLinecap="square" />
    <path d="M7 18H18" stroke="#F2A65A" strokeWidth="2" strokeLinecap="square" />
    <path d="M18 18H29" stroke="#E65364" strokeWidth="2.5" strokeLinecap="square" />
    <circle cx="29" cy="18" r="2.2" fill="#E65364" />
  </svg>
)
