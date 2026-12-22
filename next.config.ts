import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

/** IP de este computador en la red local, para abrir `npm run dev` desde el celular. Solo afecta al modo desarrollo. */
const localIps = Object.values(networkInterfaces()).flatMap((list) => list ?? []).filter((i) => i.family === "IPv4" && !i.internal).map((i) => i.address);

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  allowedDevOrigins: localIps,
  redirects: async () => [{ source: "/inicio", destination: "/", permanent: false }],
};

export default nextConfig;
