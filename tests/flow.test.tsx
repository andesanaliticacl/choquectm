import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { AppShell } from "@/components/app-shell";
import { AppStateProvider, useApp } from "@/contexts/app-state";
import { BuyStep } from "@/features/cart/buy-step";
import { ListStep } from "@/features/cart/list-step";
import { CompareStep } from "@/features/comparator/compare-step";
import { DemoPage } from "@/features/demo";
import { ChannelCard } from "@/features/home/channel-card";
import { Home } from "@/features/home/home";
import { PriceRow } from "@/features/home/price-row";
import { buildCatalog } from "@/features/store/catalog";
import { seedOffers, seedParts, seedStores } from "@/mock/seed";
import { StorePage } from "@/features/store/store";
import { Emergency } from "@/features/emergency/emergency";
import { VehicleForm } from "@/features/garage/vehicle-form";
import { PartnerForm } from "@/features/partners/partner-form";
import { Reminders } from "@/features/reminders/reminders";

const push = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/compras", useRouter: () => ({ push }) }));
beforeEach(() => { push.mockClear(); window.scrollTo = vi.fn(); });

const show = (ui: React.ReactNode) => render(<AppStateProvider><AppShell>{ui}</AppShell></AppStateProvider>);

it("lista → comparar → comprar con los totales esperados", async () => {
  const user = userEvent.setup();
  show(<><ListStep /><CompareStep /><BuyStep /></>);
  await user.click(await screen.findByRole("button", { name: /Choque frontal/ }));
  expect((await screen.findAllByText("$698.670")).length).toBeGreaterThan(0);
  expect(screen.getByText("Podrías estar pagando $46.450 de más.")).toBeInTheDocument();

  // Quitar y reincorporar recalcula al instante
  for (const name of ["Quitar Bisagra capó izquierda", "Quitar Bisagra capó derecha"]) await user.click(screen.getAllByRole("button", { name })[0]!);
  expect(screen.getAllByText("$669.710").length).toBeGreaterThan(0);
  expect(screen.getByText("Las bisagras después, cuando diga el mecánico.")).toBeInTheDocument();
  for (const b of screen.getAllByRole("button", { name: /Volver a agregar/ })) await user.click(b);
  expect(screen.getAllByText("$698.670").length).toBeGreaterThan(0);

  await user.click(screen.getByRole("radio", { name: "Retiro en tienda" }));
  expect(screen.getByText(/El capó no cabe en la micro/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Confirmar pedido" }));
  expect(push).toHaveBeenCalledWith(expect.stringMatching(/^\/compras\/listo\/.+/));
});

it("cambiar el auto activo cambia ofertas y recordatorios", async () => {
  const user = userEvent.setup();
  function AddYaris() {
    const { saveVehicle, vehicles, setActive } = useApp();
    return <>
      <button onClick={() => saveVehicle({ plate: "BBBB12", make: "Toyota", model: "Yaris", year: 2020, color: "#D13438", workshop: "X", mileageKm: 1 })}>yaris</button>
      <button onClick={() => setActive(vehicles[0]!.id)}>symbol</button>
    </>;
  }
  show(<><AddYaris /><Home /><Reminders /></>);
  expect((await screen.findAllByRole("heading", { name: "Capó", level: 3 })).length).toBeGreaterThan(0);
  await user.click(screen.getByText("yaris"));
  expect(screen.getByRole("heading", { name: "Repuestos para tu Yaris" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Capó", level: 3 })).not.toBeInTheDocument();
  expect(screen.getByText("$50.000")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Recordatorios de tu Yaris" })).toBeInTheDocument();
  expect(screen.getByText("¿A qué kilometraje la hiciste?")).toBeInTheDocument();
  await user.click(screen.getByText("symbol"));
  expect(screen.getByRole("heading", { name: "Repuestos para tu Symbol" })).toBeInTheDocument();
});

it("onboarding guiado: guarda el Symbol sin duplicarlo", async () => {
  const user = userEvent.setup();
  const Count = () => <p>autos: {useApp().vehicles.length}</p>;
  show(<><VehicleForm /><Count /></>);
  await user.type(await screen.findByLabelText("Patente"), "xx");
  await user.click(screen.getByRole("button", { name: "Continuar" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Revisa la patente");
  await user.clear(screen.getByLabelText("Patente"));
  await user.type(screen.getByLabelText("Patente"), "bb-cd.32");
  await user.click(screen.getByRole("button", { name: "Continuar" }));
  await user.selectOptions(await screen.findByLabelText("Marca"), "Renault");
  await user.selectOptions(screen.getByLabelText("Modelo"), "Symbol");
  await user.selectOptions(screen.getByLabelText("Año"), "2018");
  expect(screen.getByLabelText("Versión o fase")).toHaveValue("Zen 1.6 · Fase II");
  await user.selectOptions(screen.getByLabelText("Motor"), "K7M");
  await user.click(screen.getByRole("button", { name: "Continuar" }));
  await user.click(await screen.findByRole("button", { name: "Guardar mi auto" }));
  expect(await screen.findByText(/todo lo que veas es para tu Symbol 2018/)).toBeInTheDocument();
  expect(screen.getByText("autos: 1")).toBeInTheDocument();
});

it("la emergencia llega a pedir grúa en dos toques", async () => {
  const user = userEvent.setup();
  show(<Emergency />);
  await user.click(await screen.findByRole("button", { name: "Sí, estamos bien" }));
  await user.click(screen.getByRole("button", { name: "Choque" }));
  const link = within(screen.getByRole("main")).getByRole("link", { name: /Pedir grúa/ });
  expect(decodeURIComponent(link.getAttribute("href")!)).toContain("BB-CD 32");
});

it("quien está herido ve primero los números de emergencia", async () => {
  const user = userEvent.setup();
  show(<Emergency />);
  await user.click(await screen.findByRole("button", { name: "Hay personas heridas" }));
  await waitFor(() => expect(screen.getByRole("link", { name: /131/ })).toHaveAttribute("href", "tel:131"));
  expect(screen.getByRole("link", { name: /133/ })).toHaveAttribute("href", "tel:133");
});

it("la lupa del inicio lleva la búsqueda y respeta si es para mi auto", async () => {
  const user = userEvent.setup();
  show(<Home />);
  await user.type(await screen.findByRole("searchbox"), "óptico");
  await user.click(screen.getByRole("button", { name: "Buscar" }));
  expect(push).toHaveBeenLastCalledWith("/tienda?q=%C3%B3ptico");
  await user.click(screen.getByRole("switch"));
  await user.click(screen.getByRole("button", { name: "Buscar" }));
  expect(push).toHaveBeenLastCalledWith("/tienda?q=%C3%B3ptico&auto=no");
});

it("la búsqueda filtra por mi auto o por marca, modelo y año", async () => {
  const user = userEvent.setup();
  show(<StorePage params={{ q: "optico izquierdo" }} />);
  expect(await screen.findByText("1 repuesto")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Ver 1 que no calza" }));
  expect(screen.getByText("No calza")).toBeInTheDocument();
  await user.click(screen.getByRole("switch", { name: /Solo mi Symbol/ }));
  await user.selectOptions(screen.getByLabelText("Marca"), "Renault");
  await user.selectOptions(screen.getByLabelText("Modelo"), "Symbol");
  await user.selectOptions(screen.getByLabelText("Año"), "2015");
  // En 2015 (Fase I) calza el óptico de esa fase, no el de Fase II
  expect(screen.getByRole("heading", { name: "Óptico izquierdo (2014–2017)" })).toBeInTheDocument();
  expect(screen.getByText("Compatible")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Agregar" })).not.toBeInTheDocument();
});

it("el carro separa lo que tenemos de lo que falta", async () => {
  const user = userEvent.setup();
  show(<ListStep />);
  await user.click(await screen.findByRole("button", { name: /Choque frontal/ }));
  expect(screen.getByRole("heading", { name: "Lo tenemos (12)" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Nos falta (2)" })).toBeInTheDocument();
});

it("una marca sin precios muestra piezas para pedir, no una página vacía", async () => {
  show(<StorePage params={{ marca: "Kia" }} />);
  expect((await screen.findAllByText("Sin precio aún")).length).toBeGreaterThan(10);
  expect(screen.queryByText(/2014–2017/)).not.toBeInTheDocument();
});

it("el inicio muestra las marcas y los partners, sin 'A pedido'", async () => {
  show(<Home />);
  expect(await screen.findByRole("link", { name: "Nissan" })).toHaveAttribute("href", "/tienda?marca=Nissan");
  expect(screen.getByRole("link", { name: /Repuestos Coroca.*Ver tienda/ })).toHaveAttribute("href", "/tienda?tienda=coroca");
  expect(screen.getByRole("link", { name: /Garage Roberto Espinoza.*Agendar/ })).toBeInTheDocument();
  const partners = screen.getByRole("heading", { name: "Nuestros partners" }).closest("section")!;
  expect(within(partners).getAllByRole("link")).toHaveLength(3); // dos partners e "Incluir colaboración"
  expect(within(partners).queryByText(/Comauto|Bolomey|Adriazola/)).not.toBeInTheDocument();
  expect(screen.queryByText("A pedido")).not.toBeInTheDocument();
});

it("una marca sin modelos cargados queda elegida en la búsqueda", async () => {
  show(<StorePage params={{ marca: "Citroën" }} />);
  expect(await screen.findByLabelText("Marca")).toHaveValue("Citroën");
  expect(screen.getByLabelText("Modelo")).toBeDisabled();
});

it("sumar un negocio: valida y abre el correo con los datos", async () => {
  const user = userEvent.setup();
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  show(<PartnerForm kind="servicio" />);
  await user.click(await screen.findByRole("button", { name: "Enviar por correo" }));
  expect(open).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Nombre del negocio")).toHaveFocus();
  await user.type(screen.getByLabelText("Nombre del negocio"), "Pinturas Prueba");
  await user.type(screen.getByLabelText("Tu nombre"), "Ana");
  await user.type(screen.getByLabelText("WhatsApp o teléfono"), "9 1234 5678");
  await user.type(screen.getByLabelText("Instagram de la empresa (opcional)"), "https://www.instagram.com/pinturas.prueba/");
  await user.type(screen.getByLabelText("¿Qué ofreces?"), "Pintura");
  await user.click(screen.getByRole("button", { name: "Enviar por correo" }));
  const text = decodeURIComponent(String(open.mock.calls[0]![0]));
  expect(text).toMatch(/^mailto:contacto\.pascualdelgado@gmail\.com\?/);
  expect(text).toContain("Negocio: Pinturas Prueba");
  expect(screen.getByRole("link", { name: "Abrir en Gmail" })).toHaveAttribute("href", expect.stringContaining("contacto.pascualdelgado%40gmail.com"));
  expect(text).toContain("Instagram: https://instagram.com/pinturas.prueba");
  expect(screen.getByText(/presiona enviar en tu correo/)).toBeInTheDocument();
  open.mockRestore();
});

it("el inicio invita a sumarse junto a las marcas, los partners y al final", async () => {
  show(<Home />);
  expect(await screen.findByRole("link", { name: "Incluir mi marca" })).toHaveAttribute("href", "/sumate?tipo=marca");
  expect(screen.getByRole("link", { name: "Incluir colaboración" })).toHaveAttribute("href", "/sumate?tipo=colaboracion");
  expect(screen.getByRole("link", { name: "Agrega tu servicio" })).toHaveAttribute("href", "/sumate");
});

it("sin auto, la fila de precios dice para qué auto son y no usa demostraciones", () => {
  render(<PriceRow catalog={buildCatalog(undefined, seedParts, seedOffers, seedStores)} />);
  const card = screen.getByRole("link", { name: "Ver precios de Capó" }).closest("li")!;
  expect(card).toHaveTextContent(/Desde\$115\.490Renault Symbol 2018Ver 2 precios/);
  expect(screen.queryByText("Demostración")).not.toBeInTheDocument();
  expect(screen.queryByText("Compatible")).not.toBeInTheDocument();
});

it("el cuadro de WhatsApp solo invita al canal cuando existe el enlace", () => {
  const { rerender } = render(<ChannelCard url="" />);
  expect(screen.getByText("Próximamente")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Unirme al canal" })).not.toBeInTheDocument();
  rerender(<ChannelCard url="https://whatsapp.com/channel/prueba" />);
  expect(screen.getByRole("link", { name: "Unirme al canal" })).toHaveAttribute("href", "https://whatsapp.com/channel/prueba");
});

it("la demostración se llena, se vacía y al salir vuelven los datos propios", async () => {
  const user = userEvent.setup();
  function Mine() { const { vehicles, orders, items } = useApp(); return <p>{`autos ${vehicles.length}, pedidos ${orders.length}, piezas ${items.length}`}</p>; }
  show(<><Mine /><DemoPage /></>);
  expect(await screen.findByText("autos 1, pedidos 0, piezas 0")).toBeInTheDocument();
  expect(screen.queryByText(/^: /)).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Abrir llena" }));
  expect(push).toHaveBeenLastCalledWith("/");
  expect(await screen.findByText("autos 2, pedidos 1, piezas 7")).toBeInTheDocument();
  expect(screen.getByText(": datos de ejemplo")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Ver vacía" }));
  expect(await screen.findByText("autos 0, pedidos 0, piezas 0")).toBeInTheDocument();
  expect(screen.getByText(": página vacía")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Salir" }));
  expect(await screen.findByText("autos 1, pedidos 0, piezas 0")).toBeInTheDocument();
});

it("los servicios sin partner no se cotizan: invitan a ofrecerlos", async () => {
  const { unmount } = show(<StorePage params={{ tab: "servicios" }} />);
  expect(await screen.findByRole("link", { name: "Ofrezco limpieza" })).toHaveAttribute("href", "/sumate?tipo=servicio&servicio=limpieza");
  expect(screen.getByRole("link", { name: "Ofrezco grúa" })).toHaveAttribute("href", "/sumate?tipo=servicio&servicio=grua");
  expect(screen.getAllByText("Próximamente")).toHaveLength(2);
  expect(screen.getAllByRole("link", { name: "Cotizar por WhatsApp" })).toHaveLength(1);
  expect(screen.getByText("Garage Roberto Espinoza")).toBeInTheDocument();
  unmount();
  show(<Home />);
  expect(await screen.findByRole("link", { name: "Agregar mi servicio" })).toHaveAttribute("href", "/sumate?tipo=servicio");
  expect(screen.getByRole("link", { name: /^Taller\s*Disponible$/ })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /^Grúa\s*Pronto$/ })).toBeInTheDocument();
});

it("el formulario parte con el servicio que falta", async () => {
  show(<PartnerForm kind="servicio" offer="Servicio de grúa" />);
  expect(await screen.findByLabelText("¿Qué ofreces?")).toHaveValue("Servicio de grúa");
});
