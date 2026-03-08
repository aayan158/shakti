import logoSrc from "@/assets/shakti-logo.png";

interface ShaktiLogoProps {
  className?: string;
  size?: number;
}

const ShaktiLogo = ({ className, size = 28 }: ShaktiLogoProps) => (
  <img src={logoSrc} alt="Shakti" width={size} height={size} className={className} style={{ objectFit: "contain" }} />
);

export default ShaktiLogo;
