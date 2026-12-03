"use client";

import { useState, type CSSProperties } from "react";
import type { BillingPeriod, InstallmentStatus, RentalStatus } from "@/lib/api";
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
  /** Vazio numa locação semanal ou mensal sem data de fim. */
  end?: string | null;
  status: RentalStatus;
  /** Como o aluguel é cobrado: diz de quanto em quanto tempo renova uma locação sem data de fim. */
  period?: BillingPeriod;
  /** Data em que a moto foi devolvida, para uma locação encerrada. */
  returned?: string;
  /** Vencimentos ao longo do período. */
  marks?: RoadMark[];
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Mesmo dia e hora, em UTC, `months` meses depois; o dia passa para o último do mês quando falta. */
function addMonths(time: number, months: number) {
  const date = new Date(time);
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  return Date.UTC(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    Math.min(date.getUTCDate(), lastDay),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );
}

/** Início do período `index` (0 para o primeiro): semanas de 7 dias, ou meses do calendário. */
function periodStart(start: number, index: number, weekly: boolean) {
  return weekly ? start + index * 7 * DAY : addMonths(start, index);
}

/** Próxima renovação de uma locação sem data de fim: o primeiro início de período depois de agora. */
function nextRenewal(start: number, now: number, weekly: boolean) {
  let periods = 1;
  while (periodStart(start, periods, weekly) <= now) {
    periods += 1;
  }
  return periodStart(start, periods, weekly);
}

function openCaption(status: RentalStatus, start: number, renewal: number, now: number, weekly: boolean) {
  const renews = weekly ? "Renova toda semana" : "Renova todo mês";
  if (status === "scheduled" || now < start) {
    const days = Math.ceil((start - now) / DAY);
    return days <= 1 ? `Começa amanhã. ${renews}.` : `Começa em ${days} dias. ${renews}.`;
  }
  const day = Math.floor((now - start) / DAY) + 1;
  return `Dia ${day} da locação. ${renews}, a próxima vez em ${formatShortDate(new Date(renewal).toISOString())}.`;
}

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
export default function RentalRoad({ start, end, status, period, returned, marks = [] }: RoadProps) {
  const weekly = period === "weekly";
  const startTime = new Date(start).getTime();
  // Fixado ao abrir a página: a estrada não se mexe enquanto a pessoa lê.
  const [now] = useState(() => Date.now());
  // Sem data de fim, a estrada vai até a devolução ou até a próxima renovação.
  const openEnded = !end;
  const endTime = end
    ? new Date(end).getTime()
    : returned
      ? new Date(returned).getTime()
      : nextRenewal(startTime, now, weekly);
  const endText = end ?? returned;
  const span = Math.max(1, endTime - startTime);

  const position =
    status === "finished" || status === "cancelled"
      ? 1
      : status === "scheduled"
        ? 0
        : clamp((now - startTime) / span);
  const late = !openEnded && status === "active" && now > endTime;
  const text =
    openEnded && (status === "active" || status === "scheduled")
      ? openCaption(status, startTime, endTime, now, weekly)
      : caption(status, startTime, endTime, now, returned);

  return (
    <figure className={styles.road}>
      <div
        className={`${styles.asphalt} ${late ? styles.late : ""} ${status === "cancelled" ? styles.cancelled : ""}`}
        style={{ "--position": position } as CSSProperties}
        role="img"
        aria-label={
          endText
            ? `Período de ${formatDate(start)} a ${formatDate(endText)}. ${text}`
            : `Desde ${formatDate(start)}, sem data de fim. ${text}`
        }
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
        <span>{endText ? formatShortDate(endText) : "Sem data de fim"}</span>
      </div>
      <figcaption className={styles.caption}>{text}</figcaption>
    </figure>
  );
}
