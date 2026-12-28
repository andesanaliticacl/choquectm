"use client";
import { useState, type FormEvent } from "react";
import { useApp } from "@/contexts/AppContext";
import { conectado, insertar } from "@/services/backend";
import { categoria } from "@/services/pilot";

const CONSENTIMIENTO = "Acepto que ChoqueCTM guarde mis datos y los de mi auto para inscribirme y contactarme.";

/** Inscripción voluntaria: es lo único que envía los datos del piloto a la base. */
export default function ClubPiloto() {
  const { vehicle, prefs, updatePrefs } = useApp();
  const [f, setF] = useState({ nombre: prefs.nombre, contacto: prefs.telefono || prefs.correo, comuna: prefs.comuna });
  const [ok, setOk] = useState(false);
  const [promos, setPromos] = useState(false);
  const [estado, setEstado] = useState<"" | "enviando" | "listo">("");
  const [error, setError] = useState("");

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!f.nombre.trim() || f.contacto.trim().length < 5) return setError("Falta tu nombre o un teléfono/correo.");
    if (!ok) return setError("Marca tu permiso para inscribirte.");
    setError(""); setEstado("enviando");
    const enviado = await insertar("pilotos", {
      nombre: f.nombre.trim(), contacto: f.contacto.trim(), comuna: f.comuna.trim(), alias: prefs.alias ?? "",
      marca: vehicle?.marca, modelo: vehicle?.modelo, anio: vehicle?.anio, carroceria: vehicle?.tipo,
      categoria: vehicle ? categoria(vehicle).nombre : null, acepta_promos: promos, consentimiento: CONSENTIMIENTO,
    });
    if (!enviado) { setEstado(""); return setError("No pudimos enviar tu inscripción. Intenta de nuevo."); }
    updatePrefs({ inscrito: true });
    setEstado("listo");
  }

  return (
    <section className="card mb-4 border-2 border-ambar-400">
      <h2 className="font-extrabold">🏎️ Club de pilotos</h2>
      {!conectado() ? <p className="text-sm text-petroleo-600">Las inscripciones todavía no están abiertas.</p>
        : prefs.inscrito || estado === "listo" ? <p className="text-sm font-bold text-ahorro-600">Ya estás inscrito en el club. ¡Nos vemos en la pista!</p>
        : (
          <form onSubmit={enviar} noValidate>
            <p className="mb-2 text-sm text-petroleo-600">Gratis: entérate de eventos y beneficios para tu auto.</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {([["nombre", "Nombre"], ["contacto", "Teléfono o correo"], ["comuna", "Comuna"]] as const).map(([k, l]) => (
                <label key={k}><span className="label">{l}</span><input className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
              ))}
            </div>
            <label className="mt-2 flex gap-2 text-sm"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />{CONSENTIMIENTO}</label>
            <label className="mt-1 flex gap-2 text-sm"><input type="checkbox" checked={promos} onChange={(e) => setPromos(e.target.checked)} />Quiero avisos de eventos y promociones (opcional).</label>
            {error && <p role="alert" className="mt-2 text-sm font-bold text-alerta-600">{error}</p>}
            <button className="btn-primary mt-3" disabled={estado === "enviando"}>{estado === "enviando" ? "Enviando…" : "Inscribirme"}</button>
          </form>
        )}
    </section>
  );
}
