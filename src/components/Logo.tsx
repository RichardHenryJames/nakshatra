export function Logo({ size = 40 }: { size?: number }) {
  return <img src={`${import.meta.env.BASE_URL}icons/logo.svg`} width={size} height={size} alt="" />;
}
