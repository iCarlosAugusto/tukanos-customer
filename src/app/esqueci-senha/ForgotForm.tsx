"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { AuthShell, Field, Notice, ui } from "@/components/ui";

export default function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSending(true);
    try {
      await api.requestReset(email.trim());
      setSentTo(email.trim());
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (sentTo) {
    return (
      <AuthShell title="Confira seu email">
        <Notice tone="ok">
          Se <strong>{sentTo}</strong> tiver acesso à área do cliente, enviamos um link para criar uma
          nova senha. Ele vale por 7 dias. Se não aparecer em alguns minutos, olhe a caixa de spam.
        </Notice>
        <div className={ui.links}>
          <Link href="/entrar">Voltar para entrar</Link>
          <button type="button" className={ui.linkButton} onClick={() => setSentTo(null)}>
            Usar outro email
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Nova senha"
      lead="Informe o email da sua locação. Enviamos um link para você criar uma nova senha."
    >
      <form className={ui.form} onSubmit={submit} noValidate>
        {error && <Notice tone="error">{error}</Notice>}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button className={ui.button} type="submit" disabled={sending || !email.includes("@")}>
          {sending ? "Enviando..." : "Enviar link"}
        </button>
      </form>
      <div className={ui.links}>
        <Link href="/entrar">Voltar para entrar</Link>
      </div>
    </AuthShell>
  );
}
