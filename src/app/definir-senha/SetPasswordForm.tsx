"use client";

import Link from "next/link";
import { use, useState, type FormEvent } from "react";
import { browser } from "react-dom";
import { ApiError, api } from "@/lib/api";
import { AuthShell, Field, Notice, ui } from "@/components/ui";

const MIN_LENGTH = 8;

export default function SetPasswordForm() {
  // O token só existe no endereço aberto no navegador; até lá vale o fallback do Suspense.
  use(browser("O token vem do endereço do link do email."));
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token"));
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  // Os erros aparecem depois que o campo é deixado ou ao tentar salvar, não durante a digitação.
  const [left, setLeft] = useState({ password: false, confirmation: false });
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);

  const passwordError =
    left.password && password.length < MIN_LENGTH ? `Use pelo menos ${MIN_LENGTH} caracteres.` : null;
  const confirmationError =
    left.confirmation && confirmation !== password ? "As duas senhas precisam ser iguais." : null;
  const valid = password.length >= MIN_LENGTH && confirmation === password;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLeft({ password: true, confirmation: true });
    if (!valid || !token) {
      return;
    }
    setError(null);
    setSending(true);
    try {
      await api.setPassword(token, password);
      setDone(true);
    } catch (failure) {
      if (failure instanceof ApiError && failure.status >= 400 && failure.status < 500) {
        setExpired(true);
      } else {
        setError((failure as Error).message);
      }
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <AuthShell title="Senha criada">
        <Notice tone="ok">Pronto. Agora entre com o seu email e a senha que você acabou de criar.</Notice>
        <Link className={ui.button} href="/entrar">
          Entrar
        </Link>
      </AuthShell>
    );
  }

  if (!token || expired) {
    return (
      <AuthShell title="Link sem validade">
        <Notice tone="error">
          {token
            ? "Este link expirou ou já foi usado. Peça um novo para criar a sua senha."
            : "Este endereço está incompleto. Abra de novo o link do email ou peça um novo."}
        </Notice>
        <Link className={ui.button} href="/esqueci-senha">
          Pedir novo link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Criar senha"
      lead="Escolha a senha que você vai usar para entrar na área do cliente."
    >
      <form className={ui.form} onSubmit={submit} noValidate>
        {error && <Notice tone="error">{error}</Notice>}
        <Field
          label="Nova senha"
          hint={`Pelo menos ${MIN_LENGTH} caracteres.`}
          type="password"
          autoComplete="new-password"
          required
          value={password}
          error={passwordError}
          onBlur={() => setLeft((previous) => ({ ...previous, password: true }))}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Field
          label="Repita a senha"
          type="password"
          autoComplete="new-password"
          required
          value={confirmation}
          error={confirmationError}
          onBlur={() => setLeft((previous) => ({ ...previous, confirmation: true }))}
          onChange={(event) => setConfirmation(event.target.value)}
        />
        <button className={ui.button} type="submit" disabled={sending}>
          {sending ? "Salvando..." : "Criar senha"}
        </button>
      </form>
    </AuthShell>
  );
}
