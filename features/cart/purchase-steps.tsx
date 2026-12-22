import { Stepper } from "@/components/ui/stepper";

export const PurchaseSteps = ({ current }: { current: 0 | 1 | 2 }) => (
  <Stepper current={current} steps={[{ label: "Lista", href: "/compras" }, { label: "Comparar", href: "/compras/comparar" }, { label: "Comprar" }]} />
);
