"use client";

import Link from "next/link";
import { api, type CustomerRental } from "@/lib/api";
import { formatMoney, rentalStatusText } from "@/lib/format";
import { useLoad } from "@/lib/session";
import RentalFacts from "./RentalFacts";
import RentalRoad from "./RentalRoad";
import Vehicle from "./Vehicle";
import { ui } from "./ui";
import styles from "./app.module.css";

/** Uma locação em aberto na tela inicial. O resumo (km, prazo) vem do detalhe da locação. */
export default function RentalPanel({ item }: { item: CustomerRental }) {
  const { rental, vehicle, payment } = item;
  const detail = useLoad(() => api.rental(String(rental.id)));
  const summary = detail.data?.summary;

  return (
    <section className={styles.rental} aria-labelledby={`rental-${rental.id}`}>
      <div className={styles.rentalHead}>
        <h2 id={`rental-${rental.id}`}>
          <Vehicle name={vehicle?.name} model={vehicle?.model} />
        </h2>
        <span className={styles.status}>{rentalStatusText[rental.status]}</span>
      </div>
      <RentalRoad
        start={rental.startTime}
        end={rental.endTime}
        status={rental.status}
        period={rental.billingPeriod}
        returned={rental.returnTime}
      />
      <RentalFacts summary={summary} payment={payment} />
      <div className={styles.actions}>
        {item.onlinePayment && payment.balance > 0 ? (
          <Link className={ui.button} href={`/locacoes/${rental.id}#pagamentos`}>
            Pagar {formatMoney(payment.balance)}
          </Link>
        ) : (
          <Link className={ui.button} href={`/locacoes/${rental.id}`}>
            Ver pagamentos
          </Link>
        )}
        {rental.status === "active" && (
          <Link className={`${ui.button} ${ui.buttonQuiet}`} href={`/locacoes/${rental.id}#moto`}>
            Onde está a moto
          </Link>
        )}
      </div>
    </section>
  );
}
