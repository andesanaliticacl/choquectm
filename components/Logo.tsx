import Mascot from "./Mascot";

export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <>
      <Mascot size={size} />
      <span className="text-xl font-black italic tracking-tight">Choque<span className="ml-0.5 -skew-x-6 rounded-md bg-ambar-400 px-1.5 text-neutral-900">CTM</span></span>
    </>
  );
}
