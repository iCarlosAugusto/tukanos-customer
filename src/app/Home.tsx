"use client";

import Link from "next/link";
import AppShell from "@/components/AppShell";
import RentalPanel from "@/components/RentalPanel";
import Vehicle from "@/components/Vehicle";
import { Notice } from "@/components/ui";
import styles from "@/components/app.module.css";
import { api, type CustomerRental, type Overview, type Profile } from "@/lib/api";
import { formatMoney, formatShortDate, rentalStatusText } from "@/lib/format";
import { useLoad } from "@/lib/session";

function headline(overview: Overview, hasRentals: boolean) {
  switch (overview.status) {
    case "overdue":
      return `Você tem ${formatMoney(overview.balance)} em atraso.`;
    case "due":
      return `Você tem ${formatMoney(overview.balance)} a pagar.`;
    case "current":
      return "Você está em dia.";
    default:
      return hasRentals ? "Tudo pago." : "Nenhuma locação por enquanto.";
  }
}

const isOpen = ({ rental, payment }: CustomerRental) =>
  rental.status === "active" ||
  rental.status === "scheduled" ||
  (rental.status !== "cancelled" && payment.balance > 0);

function Standing({ profile, overview, hasRentals }: { profile: Profile; overview: Overview; hasRentals: boolean }) {
  const light =
    overview.status === "overdue" ? styles.lightOverdue : overview.status === "due" ? styles.lightDue : "";
  return (
    <section className={styles.standing} aria-live="polite">
      <p className={styles.greeting}>Olá, {profile.name.split(" ")[0]}</p>
      <h1 className={styles.headline}>
        {hasRentals && <span className={`${styles.light} ${light}`} aria-hidden="true" />}
        {headline(overview, hasRentals)}
      </h1>
      {overview.nextDueTime && (
        <p className={styles.next}>
          Próximo pagamento: {formatMoney(overview.nextDueAmount)} em {formatShortDate(overview.nextDueTime)}.
        </p>
      )}
    </section>
  );
}

function Content({ profile }: { profile: Profile }) {
  const overview = useLoad(api.overview);
  const rentals = useLoad(api.rentals);

  const error = overview.error ?? rentals.error;
  if (error) {
    return <Notice tone="error">{error.message}</Notice>;
  }
  if (!overview.data || !rentals.data) {
    return <p className={styles.greeting}>Carregando sua locação...</p>;
  }

  // Em andamento primeiro, depois agendadas, depois as encerradas que ainda devem algo.
  const order = { active: 0, scheduled: 1, finished: 2, cancelled: 3 };
  const open = rentals.data.filter(isOpen).sort((a, b) => order[a.rental.status] - order[b.rental.status]);
  const past = rentals.data.filter((item) => !isOpen(item));

  return (
    <>
      <Standing profile={profile} overview={overview.data} hasRentals={rentals.data.length > 0} />

      {rentals.data.length === 0 && (
        <p>Quando a locadora registrar a sua locação, ela aparece aqui com os pagamentos e a moto.</p>
      )}

      {open.map((item) => (
        <RentalPanel key={item.rental.id} item={item} />
      ))}

      {past.length > 0 && (
        <section className={styles.section} aria-labelledby="past">
          <h2 id="past" className={styles.sectionTitle}>
            Locações anteriores
          </h2>
          <div className={styles.past}>
            {past.map(({ rental, vehicle }) => (
              <Link key={rental.id} href={`/locacoes/${rental.id}`} className={styles.pastItem}>
                <span className={styles.pastName}>
                  <Vehicle name={vehicle?.name} />
                </span>
                <span className={styles.pastMeta}>
                  {rentalStatusText[rental.status]}
                  <br />
                  {rental.endTime || rental.returnTime
                    ? `${formatShortDate(rental.startTime)} a ${formatShortDate((rental.endTime || rental.returnTime)!)}`
                    : `Desde ${formatShortDate(rental.startTime)}`}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function Home() {
  return <AppShell>{(profile) => <Content profile={profile} />}</AppShell>;
}
