import logo from '../assets/wah-logo.png'

interface LogoProps {
  size?: number
}

export function Logo({ size = 40 }: LogoProps) {
  return (
    <img
      className="logo"
      src={logo}
      width={size}
      height={size}
      alt="WAH"
      draggable={false}
    />
  )
}
