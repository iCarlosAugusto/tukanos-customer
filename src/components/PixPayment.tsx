"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { api, type Charge } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Notice, ui } from "./ui";
import styles from "./pix.module.css";

/** Com que frequência a tela pergunta ao servidor se o Pix caiu. */
const POLL_MS = 4000;

const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

export interface PaymentTarget {
  /** Parcela a pagar, ou nada para o saldo devido agora. */
  installment?: number;
  amount: number;
  label: string;
}

/**
 * Pagamento por Pix: gera a cobrança, mostra o código copia e cola (o locatário quase sempre já
 * está no celular, então copiar é a ação principal; o QR Code serve para pagar de outro aparelho)
 * e acompanha até o pagamento cair.
 */
export default function PixPayment({
  rentalId,
  target,
  onPaid,
}: {
  rentalId: string;
  target: PaymentTarget;
  onPaid: (charge: Charge) => void;
}) {
  const [charge, setCharge] = useState<Charge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrUrl, setQrUrl] = useState<string | null>(null);

  async function start() {
    setError(null);
    setCreating(true);
    setCopied(false);
    setShowQr(false);
    setQrUrl(null);
    try {
      setCharge(await api.createCharge(rentalId, target.installment));
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setCreating(false);
    }
  }

  // Enquanto o Pix não cai, pergunta ao servidor de tempos em tempos.
  const pendingId = charge?.status === "pending" ? charge.id : null;
  useEffect(() => {
    if (pendingId === null) {
      return;
    }
    const timer = window.setInterval(() => {
      api.charge(pendingId).then(
        (current) => {
          setCharge(current);
          if (current.status === "paid") {
            onPaid(current);
          }
        },
        () => undefined,
      );
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [pendingId, onPaid]);

  const code = charge?.status === "pending" ? charge.paymentCode : undefined;
  useEffect(() => {
    if (!showQr || !code) {
      return;
    }
    let active = true;
    QRCode.toDataURL(code, { margin: 1, width: 240, errorCorrectionLevel: "M" }).then(
      (url) => active && setQrUrl(url),
      () => active && setQrUrl(null),
    );
    return () => {
      active = false;
    };
  }, [showQr, code]);

  async function copy() {
    if (!code) {
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setError("Não foi possível copiar. Selecione o código abaixo e copie.");
    }
  }

  if (!charge || charge.status === "expired" || charge.status === "cancelled") {
    return (
      <div className={styles.start}>
        {charge && (
          <Notice tone="error">Este código Pix não vale mais. Gere outro para pagar.</Notice>
        )}
        {error && <Notice tone="error">{error}</Notice>}
        <button type="button" className={ui.button} onClick={start} disabled={creating}>
          {creating ? "Gerando o Pix..." : charge ? "Gerar novo código Pix" : target.label}
        </button>
      </div>
    );
  }

  if (charge.status === "paid") {
    return <Notice tone="ok">Pagamento de {formatMoney(charge.amount)} recebido.</Notice>;
  }

  return (
    <section className={styles.panel} aria-labelledby="pix-title">
      <h3 id="pix-title" className={styles.title}>
        Pague {formatMoney(charge.amount)} com Pix
      </h3>
      <p className={styles.how}>
        Copie o código, abra o app do seu banco e escolha Pix copia e cola. Depois volte aqui: a confirmação
        aparece sozinha.
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      <button type="button" className={ui.button} onClick={copy}>
        {copied ? "Código copiado" : "Copiar código Pix"}
      </button>
      <textarea
        className={styles.code}
        readOnly
        value={code}
        rows={3}
        aria-label="Código Pix copia e cola"
        onFocus={(event) => event.currentTarget.select()}
      />
      {showQr ? (
        qrUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.qr} src={qrUrl} width={240} height={240} alt="QR Code do Pix" />
        )
      ) : (
        <button type="button" className={ui.linkButton} onClick={() => setShowQr(true)}>
          Pagar por outro aparelho com QR Code
        </button>
      )}
      <p className={styles.waiting} role="status">
        <span className={styles.pulse} aria-hidden="true" />
        Aguardando o pagamento
        {charge.expirationTime && `. O código vale até ${time.format(new Date(charge.expirationTime))}.`}
      </p>
    </section>
  );
}
