import type { ReactNode } from 'react'
import TiltedCard from './reactbits/TiltedCard'

/**
 * The site's card tilt (React Bits TiltedCard, toned down): a few degrees toward the cursor and a soft
 * sheen across the surface. "Fluid" mode lets the card's own content set its height, so it works in a
 * grid of cards with different amounts of text. No phone-motion tilt, so it never asks for permission.
 */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <TiltedCard
      containerWidth="100%"
      containerHeight="100%"
      imageWidth="100%"
      imageHeight="100%"
      rotateAmplitude={5}
      scaleOnHover={1.02}
      perspective={1100}
      radius={14}
      glare={0.35}
      shadow={0.35}
      parallax={0.3}
      smoothness={0.55}
      gyroscope={false}
      intro={false}
      showTooltip={false}
      className={`tilt-fluid ${className}`}
    >
      {children}
    </TiltedCard>
  )
}
