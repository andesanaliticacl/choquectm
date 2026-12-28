"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useApp } from "@/contexts/AppContext";
import { Empty, Header } from "@/components/ui";
import { SERVICIOS } from "@/services/servicios";
import { insertar } from "@/services/backend";
import { waLink } from "@/config";
import { fecha } from "@/utils/format";

export default function Servicio() {
  const { tipo } = useParams<{ tipo: string }>();
  return <Formulario key={tipo} tipo={tipo} />;
}

function Formulario({ tipo }: { tipo: string }) {
  const s = SERVICIOS.find((x) => x.id === tipo);
  const { vehicle, prefs, solicitudes, pedirServicio } = useApp();
  const [f, setF] = useState({ nombre: prefs.nombre, telefono: prefs.telefono, comuna: prefs.comuna, direccion: "", destino: "", nota: "" });
  const [contacto, setContacto] = useState(false);
  const [promos, setPromos] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [recibida, setRecibida] = useState(false);
  const [enviando, setEnviando] = useState(false);
  if (!s) return <Empty text="Ese servicio no existe, panita." href="/" cta="Volver al inicio" />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (enviando) return;
    if (!f.nombre.trim() || !f.direccion.trim()) return setError("Falta tu nombre o la dirección.");
    if (f.telefono.replace(/\D/g, "").length < 8) return setError("Escribe un teléfono válido.");
    if (!contacto) return setError("Necesitamos tu permiso para contactarte.");
    const auto = vehicle ? `${vehicle.marca} ${vehicle.modelo} ${vehicle.anio}, patente ${vehicle.patente}` : "Sin auto registrado";
    setMensaje([`Hola, quiero pedir: ${s!.nombre}`, `Auto: ${auto}`, `Nombre: ${f.nombre}`, `Teléfono: ${f.telefono}`,
      `Dirección: ${f.direccion}${f.comuna ? `, ${f.comuna}` : ""}`, f.destino && `Destino: ${f.destino}`, f.nota && `Detalle: ${f.nota}`,
      promos && "Acepto recibir avisos de eventos y promociones."].filter(Boolean).join("\n"));
    pedirServicio({ servicio: s!.id, fecha: new Date().toISOString(), promos });
    setError(""); setEnviando(true);
    // Si no hay base conectada o falla, queda el envío por WhatsApp.
    setRecibida(await insertar("solicitudes", {
      servicio: s!.id, nombre: f.nombre.trim(), telefono: f.telefono.trim(), comuna: f.comuna.trim(), direccion: f.direccion.trim(),
      destino: f.destino.trim(), detalle: f.nota.trim(), auto, acepta_promos: promos,
    }));
    setEnviando(false);
  }
  const campo = (k: keyof typeof f, label: string, type = "text") => (
    <label><span className="label">{label}</span><input className="input" type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
  );
  const previas = solicitudes.filter((x) => x.servicio === s.id);

  return (
    <div className="mx-auto max-w-2xl">
      <Header title={`${s.icono} ${s.nombre}`} sub={s.texto} />
      <p className="mb-3 rounded-xl bg-ambar-100 p-3 text-xs font-bold">Servicio en preparación: todavía no hay proveedores asociados ni precios publicados.</p>
      {mensaje ? (
        <div className="card">
          <p className="font-extrabold">{enviando ? "Enviando…" : recibida ? "¡Solicitud recibida! Te contactaremos." : "Tu solicitud está lista, falta enviarla por WhatsApp."}</p>
          <pre className="my-3 whitespace-pre-wrap rounded-xl bg-petroleo-50 p-3 font-sans text-sm">{mensaje}</pre>
          <div className="flex flex-wrap gap-2"><a className="btn-primary" target="_blank" rel="noreferrer" href={waLink(mensaje)}>Enviar por WhatsApp</a>{!recibida && !enviando && <button className="btn-soft" onClick={() => setMensaje("")}>Corregir</button>}</div>
        </div>
      ) : (
        <form onSubmit={enviar} noValidate className="card">
          {vehicle && <p className="mb-3 rounded-xl bg-petroleo-50 p-3 text-sm">🚗 Para tu <b>{vehicle.marca} {vehicle.modelo} {vehicle.anio}</b> · {vehicle.patente}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {campo("nombre", "Nombre")}{campo("telefono", "Teléfono", "tel")}{campo("direccion", tipo === "traslado" ? "¿Desde qué tienda o dirección?" : "¿Dónde estás?")}{campo("comuna", "Comuna")}
            {s.destino && campo("destino", s.destino)}{campo("nota", "Detalle (opcional)")}
          </div>
          <label className="mt-3 flex gap-2 text-sm"><input type="checkbox" checked={contacto} onChange={(e) => setContacto(e.target.checked)} />Acepto que me contacten por esta solicitud.</label>
          <label className="mt-1 flex gap-2 text-sm"><input type="checkbox" checked={promos} onChange={(e) => setPromos(e.target.checked)} />Quiero avisos de eventos y promociones (opcional).</label>
          {error && <p role="alert" className="mt-2 text-sm font-bold text-alerta-600">{error}</p>}
          <button className="btn-primary mt-3 w-full">Preparar solicitud</button>
        </form>
      )}
      {previas.length > 0 && <p className="mt-3 text-xs text-petroleo-600">Ya preparaste {previas.length} solicitud(es); la última el {fecha(previas[0].fecha)}.</p>}
      <div className="card mt-4"><p className="font-extrabold">¿Tienes grúa, lavado o haces repartos?</p><p className="text-sm">Súmate como proveedor.</p>
        <a className="btn-soft mt-2" target="_blank" rel="noreferrer" href={waLink(`Hola, quiero ofrecer mi servicio de ${s.nombre} en ChoqueCTM.`)}>Quiero ofrecer mi servicio</a></div>
      <Link href="/" className="mt-3 inline-block text-sm font-bold underline">Volver al inicio</Link>
    </div>
  );
}
