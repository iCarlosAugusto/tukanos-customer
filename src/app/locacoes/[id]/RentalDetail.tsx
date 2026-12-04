"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";
import AppShell from "@/components/AppShell";
import Lamp from "@/components/Lamp";
import PixPayment, { type PaymentTarget } from "@/components/PixPayment";
import RentalFacts from "@/components/RentalFacts";
import RentalRoad from "@/components/RentalRoad";
import Vehicle from "@/components/Vehicle";
import { Notice, ui } from "@/components/ui";
import styles from "@/components/app.module.css";
import { ApiError, api, type Charge, type Entry, type Installment, type Statement } from "@/lib/api";
import {
  entryTypeText,
  formatDate,
  formatDateTime,
  formatMoney,
  formatShortDate,
  installmentStatusText,
  paymentMethodText,
  plateOf,
} from "@/lib/format";
import { useLoad } from "@/lib/session";

// Lançamentos que diminuem o que o locatário deve: aparecem em verde.
const CREDITS = new Set(["payment", "discount", "depositApplied"]);

function balanceText(statement: Statement) {
  if (statement.balance > 0) {
    return statement.payment.status === "overdue"
      ? `${formatMoney(statement.balance)} em atraso.`
      : `${formatMoney(statement.balance)} a pagar agora.`;
  }
  if (statement.balance < 0) {
    return `Você tem ${formatMoney(-statement.balance)} de crédito com a locadora.`;
  }
  return "Nada a pagar agora.";
}

function InstallmentRow({ installment }: { installment: Installment }) {
  // A lista de parcelas é uma pista vertical: o ponto mostra a situação de cada uma.
  const [stepClass, stateClass] =
    installment.status === "paid"
      ? [styles.stepPaid, styles.statePaid]
      : installment.status === "overdue"
        ? [styles.stepOverdue, styles.stateOverdue]
        : installment.status === "due"
          ? [styles.stepDue, styles.stateDue]
          : ["", ""];
  const partial = installment.status !== "paid" && installment.paid > 0;
  return (
    <li className={`${styles.step} ${stepClass}`}>
      <span className={styles.rowMain}>
        {installment.total
          ? `Parcela ${installment.number} de ${installment.total}`
          : `Parcela ${installment.number}`}
      </span>
      <span className={styles.rowAmount}>{formatMoney(installment.amount)}</span>
      <span className={styles.rowSub}>Vence em {formatDate(installment.dueTime)}</span>
      <span className={`${styles.rowState} ${stateClass}`}>
        {installmentStatusText[installment.status]}
        {partial && `, falta ${formatMoney(installment.amount - installment.paid)}`}
      </span>
    </li>
  );
}

function EntryRow({ entry, reversed }: { entry: Entry; reversed: boolean }) {
  const credit = CREDITS.has(entry.type);
  const details = [
    entry.paymentMethod && paymentMethodText[entry.paymentMethod],
    entry.description,
    reversed && "estornado",
  ].filter(Boolean);
  return (
    <li className={styles.row}>
      <span className={styles.rowMain} style={reversed ? { textDecoration: "line-through" } : undefined}>
        {entryTypeText[entry.type] ?? entry.type}
      </span>
      <span className={`${styles.rowAmount} ${credit ? styles.credit : ""}`}>
        {formatMoney(entry.amount)}
      </span>
      <span className={styles.rowSub}>{details.join(", ") || " "}</span>
      <span className={styles.rowState}>{formatShortDate(entry.entryTime)}</span>
    </li>
  );
}

function Pin() {
  return (
    <svg className={styles.pin} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22s7-6.4 7-12.2A7 7 0 0 0 5 9.8C5 15.6 12 22 12 22Z" />
      <circle cx="12" cy="9.75" r="2.6" />
    </svg>
  );
}

function WhereIsTheBike({ id }: { id: string }) {
  const [asked, setAsked] = useState(false);
  const position = useLoad(() => api.position(id), asked);

  return (
    <section className={styles.whereSection} id="moto" aria-labelledby="moto-title">
      <h2 id="moto-title" className={styles.subTitle}>
        Onde está a moto
      </h2>
      {!asked && (
        <button type="button" className={`${ui.button} ${ui.buttonQuiet}`} onClick={() => setAsked(true)}>
          Mostrar a última localização
        </button>
      )}
      {asked && position.error && (
        <Notice tone="error">
          A moto ainda não enviou a localização. Tente de novo em alguns minutos.
        </Notice>
      )}
      {asked && !position.error && !position.data && <p className={styles.rowSub}>Buscando a localização...</p>}
      {position.data && (
        <div className={styles.where}>
          <Pin />
          <span className={styles.whereAddress}>
            {position.data.address ??
              `${position.data.latitude.toFixed(5)}, ${position.data.longitude.toFixed(5)}`}
          </span>
          <span className={styles.whereTime}>Recebida em {formatDateTime(position.data.fixTime)}</span>
          <a
            className={`${ui.button} ${styles.whereButton}`}
            href={`https://www.google.com/maps/search/?api=1&query=${position.data.latitude},${position.data.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Abrir no mapa
          </a>
        </div>
      )}
    </section>
  );
}

/**
 * O que o locatário pode pagar agora: o saldo devido, ou, sem saldo, adiantar a parcela mais
 * antiga em aberto. O servidor recalcula o valor; aqui é só o texto do botão.
 */
function paymentTarget(statement: Statement): PaymentTarget | null {
  if (statement.balance > 0) {
    return { amount: statement.balance, label: `Pagar ${formatMoney(statement.balance)} com Pix` };
  }
  const next = statement.installments.find((installment) => installment.status !== "paid");
  if (next) {
    const amount = next.amount - next.paid;
    return {
      installment: next.number,
      amount,
      label: `Adiantar a parcela ${next.number} (${formatMoney(amount)}) com Pix`,
    };
  }
  return null;
}

function Content({ id, onPaid }: { id: string; onPaid: (charge: Charge) => void }) {
  const detail = useLoad(() => api.rental(id));
  const statement = useLoad(() => api.statement(id));

  const error = detail.error ?? statement.error;
  if (error) {
    return (
      <>
        <Notice tone="error">
          {error instanceof ApiError && error.status === 404 ? "Não encontramos esta locação." : error.message}
        </Notice>
        <Link href="/">Voltar para suas locações</Link>
      </>
    );
  }
  if (!detail.data || !statement.data) {
    return <p className={ui.loading}>Carregando a locação...</p>;
  }

  const { rental, vehicle, summary, payment } = detail.data;
  const { installments, entries } = statement.data;
  const target = paymentTarget(statement.data);
  const reversedIds = new Set(entries.filter((e) => e.type === "reversal").map((e) => e.reversedEntryId));
  const marks = installments.map((installment) => ({
    time: installment.dueTime,
    status: installment.status,
    label: `Parcela ${installment.number} de ${installment.total}: ${formatMoney(installment.amount)}, ${installmentStatusText[installment.status].toLowerCase()}`,
  }));

  const owed = statement.data.balance > 0 ? statement.data.payment.status : "current";

  return (
    <div className={styles.detail}>
      <Link href="/" className={styles.back}>
        <svg className={styles.backIcon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3.5 5.5 8 10 12.5" />
        </svg>
        Voltar para suas locações
      </Link>

      <section className={styles.sheet} aria-labelledby="vehicle-title">
        <RentalRoad
          start={rental.startTime}
          end={rental.endTime}
          status={rental.status}
          period={rental.billingPeriod}
          returned={rental.returnTime}
          marks={marks}
          plate={!!plateOf(vehicle?.name)}
        >
          <h1 id="vehicle-title">
            <Vehicle name={vehicle?.name} model={vehicle?.model} />
          </h1>
        </RentalRoad>
        <div className={styles.sheetBody}>
          <RentalFacts summary={summary} payment={payment} />
          {rental.status === "active" && <WhereIsTheBike id={id} />}
        </div>
      </section>

      <div className={styles.detailSide}>
        <section className={styles.section} id="pagamentos" aria-labelledby="payments-title">
          <h2 id="payments-title" className={styles.sectionTitle}>
            Pagamentos
          </h2>
          <p className={styles.balance}>
            <Lamp status={owed} />
            <span>{balanceText(statement.data)}</span>
          </p>
          {target && detail.data.onlinePayment && (
            <PixPayment rentalId={id} target={target} onPaid={onPaid} />
          )}
          {target && !detail.data.onlinePayment && statement.data.balance > 0 && (
            <p className={styles.rowSub}>Para pagar, combine com a locadora.</p>
          )}
          {statement.data.depositHeld > 0 && (
            <p className={styles.rowSub}>Caução com a locadora: {formatMoney(statement.data.depositHeld)}.</p>
          )}
          {installments.length > 0 && (
            <ol className={styles.timeline} aria-label="Parcelas">
              {installments.map((installment) => (
                <InstallmentRow key={installment.number} installment={installment} />
              ))}
            </ol>
          )}
        </section>

        <section className={styles.section} aria-labelledby="history-title">
          <h2 id="history-title" className={styles.sectionTitle}>
            Histórico
          </h2>
          {entries.length === 0 ? (
            <p className={styles.rowSub}>Nenhum pagamento ou cobrança registrado ainda.</p>
          ) : (
            <ul className={styles.list}>
              {[...entries]
                .filter((entry) => entry.type !== "reversal")
                .reverse()
                .map((entry) => (
                  <EntryRow key={entry.id} entry={entry} reversed={reversedIds.has(entry.id)} />
                ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function RentalDetail() {
  const { id } = useParams<{ id: string }>();
  // Um pagamento recebido recarrega a locação (o extrato e as parcelas mudam) e deixa o aviso.
  const [version, setVersion] = useState(0);
  const [paid, setPaid] = useState<Charge | null>(null);
  const handlePaid = useCallback((charge: Charge) => {
    setPaid(charge);
    setVersion((value) => value + 1);
  }, []);
  return (
    <AppShell>
      {() => (
        <>
          {paid && (
            <Notice tone="ok">
              Pagamento de {formatMoney(paid.amount)} recebido. O extrato abaixo já está atualizado.
            </Notice>
          )}
          <Content key={version} id={id} onPaid={handlePaid} />
        </>
      )}
    </AppShell>
  );
}
