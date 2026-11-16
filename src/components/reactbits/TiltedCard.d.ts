// Types for the JavaScript TiltedCard (React Bits), so TypeScript files can import it.
import type { CSSProperties, MouseEvent, KeyboardEvent, ReactNode } from 'react'

export type TiltedCardProps = {
  imageSrc?: string
  altText?: string
  children?: ReactNode
  captionText?: string
  showTooltip?: boolean
  overlayContent?: ReactNode
  displayOverlayContent?: boolean
  overlayDepth?: number
  backContent?: ReactNode
  flipOnClick?: boolean
  flipped?: boolean
  onFlip?: (flipped: boolean) => void
  onClick?: (event: MouseEvent | KeyboardEvent) => void
  containerWidth?: number | string
  containerHeight?: number | string
  imageWidth?: number | string
  imageHeight?: number | string
  rotateAmplitude?: number
  scaleOnHover?: number
  perspective?: number | string
  radius?: number | string
  smoothness?: number
  glare?: number
  glareColor?: string
  shadow?: number
  parallax?: number
  axis?: 'both' | 'horizontal' | 'vertical'
  reverse?: boolean
  trackWindow?: boolean
  floating?: boolean
  gyroscope?: boolean
  intro?: boolean
  introDelay?: number
  className?: string
  style?: CSSProperties
}

declare const TiltedCard: (props: TiltedCardProps) => JSX.Element
export const TiltedCardLayer: (props: { depth?: number; className?: string; style?: CSSProperties; children?: ReactNode }) => JSX.Element
export default TiltedCard
