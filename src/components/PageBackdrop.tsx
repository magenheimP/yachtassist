import Image from "next/image";

// The home page photo, darkened, behind every other page. It stays still while the
// page scrolls. The home page has its own, brighter one. `lvh` keeps it covering the
// screen when a phone browser hides its address bar.
export function PageBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh"
    >
      <Image
        src="/images/hero.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[70%_40%]"
      />
      <div className="absolute inset-0 bg-linear-to-b from-navy-900/70 to-navy-900/85 to-[26rem]" />
    </div>
  );
}
