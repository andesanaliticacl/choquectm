import { render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { CountUp, Confetti } from "@/components/celebration";

it("sin movimiento reducido hay confeti y el ahorro sube hasta el valor exacto", async () => {
  const { container } = render(<><Confetti /><CountUp amount={46_450} /></>);
  expect(container.querySelectorAll("[aria-hidden] > span.absolute")).toHaveLength(44);
  expect(container.querySelector(".price")).toHaveTextContent("$0");
  await waitFor(() => expect(container.querySelector(".price")).toHaveTextContent("$46.450"), { timeout: 4000 });
  expect(screen.getAllByText("$46.450").length).toBeGreaterThan(0);
});
