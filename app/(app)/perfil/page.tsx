import type { Metadata } from "next";
import { Profile } from "@/features/profile/profile";

export const metadata: Metadata = { title: "Perfil" };

export default function Page() {
  return <Profile />;
}
