"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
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
  /** O veículo, logo abaixo da pista. */
  children?: ReactNode;
  /** O veículo é uma placa: ela fica presa na beira da pista, como na traseira da moto. */
  plate?: boolean;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function caption(status: RentalStatus, start: number, end: number, now: number, returned?: string) {
  const total = Math.max(1, Math.round((end - start) / DAY));
  if (status === "cancelled") {
    return "Locação cancelada.";
  }
  if (status === "finished") {
    return returned ? `Encerrada. Moto devolvida em ${formatDate(returned)}.` : "Locação encerrada.";
  }
  if (status === "scheduled" || now < start) {
    const days = Math.ceil((start - now) / DAY);
    return days <= 1 ? "Agendada. Começa amanhã." : `Agendada. Começa em ${days} dias.`;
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

/** Moto de lado: rodas, banco e tanque, motor, garfo e guidão. */
function Moto() {
  return (
    <svg viewBox="0 0 64 38" aria-hidden="true">
      <path className={styles.stroke} d="M13 27 L26 21 M51 27 L44 9.5 M41.5 8.5 L47.5 6.5" />
      <path className={styles.soft} d="M17 25.5 L31 26" />
      <rect className={styles.engine} x="23" y="18.5" width="11.5" height="7.5" rx="1.75" />
      <path className={styles.fill} d="M6.5 15.5 H24 Q26.2 15.5 28 12.6 L37.6 9.3 Q42 8.4 43 11.2 L41.2 17.2 L34 19.2 H22 L9.5 18.4 Z" />
      <circle className={styles.fill} cx="46.6" cy="12.6" r="2.3" />
      <circle className={styles.wheel} cx="13" cy="27" r="8.5" />
      <circle className={styles.wheel} cx="51" cy="27" r="8.5" />
      <circle className={styles.fill} cx="13" cy="27" r="2" />
      <circle className={styles.fill} cx="51" cy="27" r="2" />
    </svg>
  );
}

/**
 * O período da locação desenhado como estrada vista de cima: o trecho já rodado tem a faixa
 * contínua, o que falta é tracejado, e a moto fica no dia de hoje. Os vencimentos cruzam a pista
 * como marcas de pedágio.
 */
export default function RentalRoad({ start, end, status, returned, marks = [], children, plate }: RoadProps) {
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
  const active = status === "active";
  const late = active && now > endTime;
  const text = caption(status, startTime, endTime, now, returned);

  return (
    <div className={styles.road}>
      <div
        className={`${styles.asphalt} ${late ? styles.late : ""} ${status === "cancelled" ? styles.cancelled : ""}`}
        style={{ "--position": position } as CSSProperties}
        role="img"
        aria-label={`Período de ${formatDate(start)} a ${formatDate(end)}. ${text}`}
      >
        <span className={styles.date}>{formatShortDate(start)}</span>
        <span className={`${styles.date} ${styles.dateEnd}`}>{formatShortDate(end)}</span>
        <span className={styles.lane}>
          <span className={`${styles.driven} ${active ? styles.drawing : ""}`} />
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
            <span className={`${styles.moto} ${active ? styles.arriving : ""}`}>
              <Moto />
              {active && !late && <span className={styles.today}>Hoje</span>}
            </span>
          )}
        </span>
      </div>
      {children && <div className={plate ? styles.mounted : styles.below}>{children}</div>}
      <p className={styles.caption}>{text}</p>
    </div>
  );
}

/** Estrada das telas de acesso: só desenho, com a moto chegando uma vez ao abrir. */
export function RoadArt() {
  return (
    <div className={`${styles.asphalt} ${styles.art}`} style={{ "--position": 0.62 } as CSSProperties} aria-hidden="true">
      <span className={styles.lane}>
        <span className={`${styles.driven} ${styles.drawing}`} />
        <span className={styles.remaining} />
        <span className={`${styles.moto} ${styles.arriving}`}>
          <Moto />
        </span>
      </span>
    </div>
  );
}
