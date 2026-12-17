import mascot from '../assets/wah-mascot.png'

/** The WAH mascots. Decorative, so it is hidden from assistive tech. */
export function Mascot({ className }: { className?: string }) {
  return (
    <img
      className={className}
      src={mascot}
      width={698}
      height={479}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  )
}
