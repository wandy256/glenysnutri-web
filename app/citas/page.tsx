import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../SiteChrome";
import { CITAS_WEB, CENTRO, DIRECCION, MODO_CITAS, WHATSAPP_URL } from "../../lib/site";
import Reserva from "./Reserva";
import styles from "./citas.module.css";

export const metadata: Metadata = {
  title: "Cita pediátrica | Dra. Glenys Nina Cuevas",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function Citas() {
  return (
    <>
      <SiteHeader />
      <main className={styles.pagina}>
        <div className={styles.intro}>
          <p className="kicker">Pediatría · San Cristóbal</p>
          <h1>Reserva el día de tu visita<span className="dot-pink">.</span></h1>
          <p>Para niños y adolescentes ya registrados con la Dra. Glenys. La atención es <strong>por orden de llegada</strong>. Recibirás tu turno en recepción.</p>
          <div className={styles.lugar}>
            <strong>{CENTRO}</strong>
            <p>{DIRECCION}</p>
            <p>Lunes de 8:00 a. m. a 4:00 p. m.<br />Viernes desde las 4:00 p. m.</p>
          </div>
        </div>
        <div className={styles.panel}>
          {CITAS_WEB ? <Reserva ensayo={MODO_CITAS === "ensayo"} /> :
            <p>Las reservas en línea todavía no están abiertas. Escríbenos para coordinar tu visita.</p>}
          <p className={styles.ayuda}>¿Primera visita, nutrición o necesitas ayuda?<br />
            <a className="text-link" href={WHATSAPP_URL} target="_blank" rel="noreferrer">Hablar con secretaría por WhatsApp ↗</a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
