"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { CENTRO } from "../../lib/site";
import styles from "./citas.module.css";

type Paso = "solicitar" | "verificar" | "reservar" | "fin";
const pasos = { solicitar: "Datos del paciente", verificar: "Verifica tu teléfono", reservar: "Elige un día" };
const formato = new Intl.DateTimeFormat("es-DO", { weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:"UTC" });
const fecha = (dia: string) => formato.format(new Date(dia));
const corta = new Intl.DateTimeFormat("es-DO", { day: "numeric", month: "short", timeZone: "UTC" });
const api = "https://rzuisjjljshcldrmiwbc.supabase.co/functions/v1/glenys-citas";
const suscribir = () => () => {};

export default function Reserva({ ensayo }: { ensayo: boolean }) {
  // Sin JavaScript, el navegador no debe enviar los datos del menor a GitHub Pages.
  const listo = useSyncExternalStore(suscribir, () => true, () => false);
  const [paso, cambiar] = useState<Paso>("solicitar");
  const [dias, actualizar] = useState<string[]>([]);
  const [dia, elegir] = useState("");
  const [ocupado, esperar] = useState(false);
  const [error, avisar] = useState("");
  const reto = useRef("");
  const sesion = useRef("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const inicial = useRef(true);

  useEffect(() => {
    if (!inicial.current && titulo.current) {
      const encabezado = titulo.current;
      encabezado.focus({ preventScroll: true });
      const top = encabezado.getBoundingClientRect().top;
      if (top < 110 || top > window.innerHeight / 2) encabezado.scrollIntoView({ block: "start" });
    }
    inicial.current = false;
  }, [paso]);

  function reiniciar() {
    reto.current = sesion.current = "";
    actualizar([]);
    elegir("");
    avisar("");
    cambiar("solicitar");
  }

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ocupado) return;
    const campos = Object.fromEntries(new FormData(event.currentTarget));
    // Solo para una invitación temporal del consultorio. El servidor valida el vínculo y el SMS.
    const invitacion = /^#prueba=([a-f0-9]{64})$/.exec(location.hash)?.[1];
    const celular = String(campos.telefono).replace(/[ +().-]/g, "");
    const numeroInvitado = invitacion && /^1?[2-9]\d{9}$/.test(celular);
    if (paso === "solicitar" && !numeroInvitado && !/^1?(809|829|849)\d{7}$/.test(celular)) {
      avisar("Escribe el número dominicano de 10 dígitos del tutor.");
      return;
    }
    esperar(true);
    avisar("");
    try {
      if (ensayo && location.hostname !== "127.0.0.1") throw new Error();
      const datos = paso === "reservar" ? { sesion: sesion.current, dia }
        : paso === "verificar" ? { reto: reto.current, codigo: campos.codigo }
        : invitacion ? { ...campos, invitacion } : campos;
      const res = await fetch(ensayo ? "http://127.0.0.1:4188/" : api, {
        method: "POST", headers: { "Content-Type": "application/json" },
        cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
        body: JSON.stringify({ accion: paso, ...datos }), signal: AbortSignal.timeout(15000),
      });
      const r = await res.json();
      if (res.ok && paso === "solicitar" && r.estado === "enviado" && r.reto) {
        reto.current = r.reto;
        cambiar("verificar");
      } else if (res.ok && paso === "verificar" && r.estado === "verificado" && r.sesion) {
        sesion.current = r.sesion;
        reto.current = "";
        actualizar(r.dias);
        cambiar("reservar");
      } else if (paso === "reservar" && r.estado === "ocupado") {
        actualizar(r.dias);
        elegir("");
        avisar("Ese día ya no está disponible o ya tienes una cita. Revisa las demás fechas.");
      } else if (res.ok && paso === "reservar" && r.estado === "reservada" && r.dia === dia) {
        sesion.current = "";
        cambiar("fin");
      } else if (r.estado === "invalido") {
        avisar(paso === "verificar" ? "El código no es válido o venció. Revisa los datos o solicita otro código."
          : paso === "reservar" ? "No pudimos validar tu sesión. Vuelve a empezar o llama a secretaría."
          : "Revisa el primer nombre, el primer apellido y el teléfono del tutor.");
      } else throw new Error();
    } catch {
      avisar(paso === "reservar"
        ? "No pudimos comprobar la reserva. Reintenta con el mismo día o consulta a secretaría antes de reservar otra vez."
        : "No pudimos conectar con la agenda. Intenta más tarde o escríbenos por WhatsApp.");
    } finally {
      esperar(false);
    }
  }

  return (
    <>
      {ensayo && <p className={styles.demo}>Prueba local · Sin SMS ni citas reales. Usa Luna Prueba, 8095550100 y el código 123456.</p>}
      {paso === "fin" ? <div role="status">
        <p className="kicker">{ensayo ? "Simulación completada" : "Cita registrada"}</p>
        <h2 ref={titulo} tabIndex={-1}>{fecha(dia)}</h2>
        <p>{CENTRO}</p>
        <p>{new Date(dia).getUTCDay() === 1 ? "De 8:00 a. m. a 4:00 p. m." : "Desde las 4:00 p. m."} El turno se asigna al llegar. Esta reserva no fija una hora.</p>
        <Link href="/" className="text-link">Volver al inicio →</Link>
      </div> : <form key={paso} method="post" onSubmit={enviar} autoComplete="off" aria-busy={ocupado}>
        <p className={styles.paso}>Paso {Object.keys(pasos).indexOf(paso) + 1} de 3</p>
        <h2 ref={titulo} tabIndex={-1}>{pasos[paso]}</h2>
        <noscript>Activa JavaScript para reservar o contacta a secretaría por WhatsApp.</noscript>
        <fieldset disabled={ocupado || !listo}>
          {paso === "solicitar" && <>
            <p>Escribe los datos tal como aparecen en la ficha del consultorio.</p>
            <div className={styles.nombres}>
              <label>Primer nombre<input name="nombre" maxLength={50} required readOnly={ensayo} defaultValue={ensayo ? "Luna" : ""} /></label>
              <label>Primer apellido<input name="apellido" maxLength={50} required readOnly={ensayo} defaultValue={ensayo ? "Prueba" : ""} /></label>
            </div>
            <label>Celular del tutor registrado<input name="telefono" type="tel" required maxLength={20} placeholder="809 000 0000" readOnly={ensayo} defaultValue={ensayo ? "8095550100" : ""} /></label>
            <small>Usaremos los datos para verificar la ficha y registrar la cita. Al solicitar el código, aceptas recibir un SMS de verificación en este celular.</small>
          </>}
          {paso === "verificar" && <>
            <p>Si los datos coinciden, recibirás un SMS en el celular registrado. El código vence en 5 minutos.</p>
            <label>Código de 6 dígitos<input name="codigo" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required /></label>
            <small>Si no llega, revisa los datos o contacta a secretaría. Espera un minuto antes de volver a solicitarlo.</small>
          </>}
          {paso === "reservar" && (dias.length ? <>
            <p>Estas fechas tienen cupo. La atención es por orden de llegada.</p>
            <div className={styles.dias} role="group" aria-label="Fechas disponibles">
              {dias.map(d => <button key={d} type="button" aria-label={fecha(d)} aria-pressed={dia===d} onClick={()=>elegir(d)}>
                <strong>{new Date(d).getUTCDay() === 1 ? "Lunes" : "Viernes"}</strong>{" "}
                {corta.format(new Date(d))}
              </button>)}
            </div>
          </> : <p>No hay días disponibles en las próximas seis semanas. Consulta con secretaría.</p>)}
          {error && <p role="alert" className={styles.error}>{error}</p>}
          {(paso !== "reservar" || dias.length>0) && <button className={styles.enviar} disabled={paso==="reservar" && !dia}>
            {ocupado ? "Un momento…" : paso === "solicitar" ? "Recibir código por SMS" : paso === "verificar" ? "Ver días disponibles" : dia ? `Confirmar · ${fecha(dia)}` : "Confirmar reserva"}
          </button>}
          {paso !== "solicitar" && <button type="button" className={styles.volver} onClick={reiniciar}>
            {paso === "verificar" ? "Revisar datos o pedir otro código" : "Volver a empezar"}
          </button>}
        </fieldset>
      </form>}
    </>
  );
}
