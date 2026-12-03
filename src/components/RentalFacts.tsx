import type { CSSProperties } from "react";
import type { Payment, Summary } from "@/lib/api";
import { formatKm, formatMoney, formatShortDate } from "@/lib/format";
import styles from "./app.module.css";

interface Row {
  label: string;
  value: string;
  alert?: boolean;
  /** Quanto da franquia de km já foi usado (1 = toda). */
  meter?: number;
}

/** Os números de uma locação, em linhas de rótulo e valor. */
export default function RentalFacts({ summary, payment }: { summary?: Summary; payment: Payment }) {
  const rows: Row[] = [];

  if (summary) {
    if (summary.startPending) {
      rows.push({ label: "Km rodados", value: "Aguardando o primeiro sinal da moto" });
    } else if (summary.unlimited || summary.allowance <= 0) {
      rows.push({ label: "Km rodados", value: formatKm(summary.distance) });
    } else {
      rows.push({
        label: "Km rodados",
        value: `${formatKm(summary.distance)} de ${formatKm(summary.allowance)}`,
        meter: summary.distance / summary.allowance,
      });
    }
    if (summary.extraDistance > 0) {
      rows.push({
        label: "Km além da franquia",
        value: `${formatKm(summary.extraDistance)}, ${formatMoney(summary.extraCost)}`,
        alert: true,
      });
    }
  }

  if (payment.balance > 0) {
    rows.push({
      label: payment.status === "overdue" ? "Em atraso" : "A pagar agora",
      value: formatMoney(payment.balance),
      alert: payment.status === "overdue",
    });
  } else if (payment.balance < 0) {
    rows.push({ label: "Crédito com a locadora", value: formatMoney(-payment.balance) });
  }

  if (payment.nextDueTime) {
    rows.push({
      label: "Próximo vencimento",
      value: `${formatMoney(payment.nextDueAmount)} em ${formatShortDate(payment.nextDueTime)}`,
    });
  }

  if (rows.length === 0) {
    return null;
  }

  return (
    <dl className={styles.facts}>
      {rows.map((row) => (
        <div key={row.label} className={styles.fact}>
          <dt>{row.label}</dt>
          <dd className={row.alert ? styles.factAlert : undefined}>{row.value}</dd>
          {row.meter !== undefined && (
            <dd className={styles.meter} aria-hidden="true">
              <span
                className={row.meter > 1 ? styles.meterOver : undefined}
                style={{ "--fill": Math.min(1, row.meter) } as CSSProperties}
              />
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
