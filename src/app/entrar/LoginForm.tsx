"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError, api } from "@/lib/api";
import { AuthShell, Field, Notice, ui } from "@/components/ui";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  // Quem já está com a sessão aberta vai direto para a locação.
  useEffect(() => {
    api.profile().then(
      () => router.replace("/"),
      () => undefined,
    );
  }, [router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSending(true);
    try {
      await api.login(email.trim(), password);
      router.replace("/");
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 401
          ? "Email ou senha incorretos. Confira e tente de novo."
          : (failure as Error).message,
      );
      setSending(false);
    }
  }

  return (
    <AuthShell
      title="Sua locação"
      lead="Entre para ver os pagamentos, o contrato e onde está a sua moto."
    >
      <form className={ui.form} onSubmit={submit} noValidate>
        {error && <Notice tone="error">{error}</Notice>}
        <Field
          label="Email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          label="Senha"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button className={ui.button} type="submit" disabled={sending || !email || !password}>
          {sending ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <div className={ui.links}>
        <Link href="/esqueci-senha">Esqueci minha senha</Link>
      </div>
    </AuthShell>
  );
}
