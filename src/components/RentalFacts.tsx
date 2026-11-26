import { Fragment } from "react";
import type { Payment, Summary } from "@/lib/api";
import { formatKm, formatMoney, formatShortDate } from "@/lib/format";
import styles from "./app.module.css";

/** Os números de uma locação, em linhas de rótulo e valor. */
export default function RentalFacts({ summary, payment }: { summary?: Summary; payment: Payment }) {
  const rows: { label: string; value: string; alert?: boolean }[] = [];

  if (summary) {
    if (summary.startPending) {
      rows.push({ label: "Km rodados", value: "Aguardando o primeiro sinal da moto" });
    } else {
      rows.push({
        label: "Km rodados",
        value: summary.unlimited
          ? formatKm(summary.distance)
          : `${formatKm(summary.distance)} de ${formatKm(summary.allowance)}`,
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
        <Fragment key={row.label}>
          <dt>{row.label}</dt>
          <dd className={row.alert ? styles.factAlert : undefined}>{row.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
