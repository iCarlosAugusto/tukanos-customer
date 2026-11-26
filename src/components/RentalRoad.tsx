"use client";

import { useState, type CSSProperties } from "react";
import type { InstallmentStatus, RentalStatus } from "@/lib/api";
import { formatDate, formatShortDate } from "@/lib/format";
import styles from "./road.module.css";

const DAY = 24 * 60 * 60 * 1000;

export interface RoadMark {
  time: string;
  status: InstallmentStatus;
  label: string;
}

interface RoadProps {
  start: string;
  end: string;
  status: RentalStatus;
  /** Data em que a moto foi devolvida, para uma locação encerrada. */
  returned?: string;
  /** Vencimentos ao longo do período. */
  marks?: RoadMark[];
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function caption(status: RentalStatus, start: number, end: number, now: number, returned?: string) {
  const total = Math.max(1, Math.round((end - start) / DAY));
  if (status === "cancelled") {
    return "Locação cancelada.";
  }
  if (status === "finished") {
    return returned ? `Moto devolvida em ${formatDate(returned)}.` : "Locação encerrada.";
  }
  if (status === "scheduled" || now < start) {
    const days = Math.ceil((start - now) / DAY);
    return days <= 1 ? "Começa amanhã." : `Começa em ${days} dias.`;
  }
  if (now > end) {
    const late = Math.ceil((now - end) / DAY);
    return late === 1
      ? "O prazo terminou ontem. Combine a devolução com a locadora."
      : `O prazo terminou há ${late} dias. Combine a devolução com a locadora.`;
  }
  const day = Math.min(total, Math.floor((now - start) / DAY) + 1);
  const left = Math.max(0, Math.ceil((end - now) / DAY));
  return `Dia ${day} de ${total}. Faltam ${left} ${left === 1 ? "dia" : "dias"}.`;
}

/**
 * O período da locação desenhado como estrada: a faixa já percorrida é contínua, o que falta é
 * tracejado, e a moto fica no dia de hoje. Os vencimentos aparecem como marcas na pista.
 */
export default function RentalRoad({ start, end, status, returned, marks = [] }: RoadProps) {
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();
  // Fixado ao abrir a página: a estrada não se mexe enquanto a pessoa lê.
  const [now] = useState(() => Date.now());
  const span = Math.max(1, endTime - startTime);

  const position =
    status === "finished" || status === "cancelled"
      ? 1
      : status === "scheduled"
        ? 0
        : clamp((now - startTime) / span);
  const late = status === "active" && now > endTime;
  const text = caption(status, startTime, endTime, now, returned);

  return (
    <figure className={styles.road}>
      <div
        className={`${styles.asphalt} ${late ? styles.late : ""} ${status === "cancelled" ? styles.cancelled : ""}`}
        style={{ "--position": position } as CSSProperties}
        role="img"
        aria-label={`Período de ${formatDate(start)} a ${formatDate(end)}. ${text}`}
      >
        <span className={styles.driven} />
        <span className={styles.remaining} />
        {marks.map((mark) => (
          <span
            key={mark.time}
            className={`${styles.mark} ${styles[mark.status]}`}
            style={{ "--at": clamp((new Date(mark.time).getTime() - startTime) / span) } as CSSProperties}
            title={mark.label}
          />
        ))}
        {status !== "cancelled" && (
          <span className={`${styles.moto} ${status === "active" ? styles.arriving : ""}`}>
            <svg viewBox="0 0 44 26" width="44" height="26" aria-hidden="true">
              <circle className={styles.wheel} cx="9" cy="18" r="6" />
              <circle className={styles.wheel} cx="35" cy="18" r="6" />
              {/* Banco, tanque e motor formam o corpo; garfo e guidão na frente. */}
              <path className={styles.body} d="M12 11 H22 L27 8 H31 L29 13 L24 17 H15 Z" />
              <path className={styles.frame} d="M9 18 L14 13 M29 9 L35 18 M28 6 L33 5" />
            </svg>
          </span>
        )}
      </div>
      <div className={styles.ends} aria-hidden="true">
        <span>{formatShortDate(start)}</span>
        <span>{formatShortDate(end)}</span>
      </div>
      <figcaption className={styles.caption}>{text}</figcaption>
    </figure>
  );
}
