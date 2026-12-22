import { Mascot } from "./brand/art";

export const EmptyState = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-8 text-center">
    <Mascot blink className="size-28" />
    <h2 className="text-2xl">{title}</h2>
    {children}
  </div>
);
