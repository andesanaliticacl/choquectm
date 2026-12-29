import Mascot from "./Mascot";

export default function Logo({ size = 48 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2 text-white">
      <Mascot size={size} />
      <span className="font-titular text-[28px] uppercase leading-none tracking-tight sm:text-[34px]">Choque<span className="text-ambar-400">CTM</span></span>
    </span>
  );
}
