"use client";

import Link from "next/link";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { RoadArt } from "./RentalRoad";
import styles from "./ui.module.css";

export { styles as ui };

/** Cabeçalho das telas do locatário logado: a marca e, à direita, o que vier (o "Sair"). */
export function Header({ children }: { children?: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={`${styles.frame} ${styles.headerInner}`}>
        <Link href="/" className={styles.brand}>
          Tukanos
        </Link>
        {children}
      </div>
    </header>
  );
}

/**
 * Telas de acesso: um painel de asfalto com a estrada (em cima no celular, à esquerda no
 * computador) e o formulário ao lado.
 */
export function AuthShell({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.authPage}>
      <div className={styles.authArt}>
        <p className={styles.authBrand}>
          <Link href="/" className={styles.brandOnRoad}>
            Tukanos
          </Link>
          <span className={styles.authArea}>Área do cliente</span>
        </p>
        <RoadArt />
      </div>
      <main className={styles.auth}>
        <h1 className={styles.authTitle}>{title}</h1>
        {lead && <p className={styles.lead}>{lead}</p>}
        {children}
      </main>
    </div>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string | null;
}

export function Field({ label, hint, error, ...input }: FieldProps) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {hint && (
        <span id={`${id}-hint`} className={styles.hint}>
          {hint}
        </span>
      )}
      <input id={id} className={styles.input} aria-invalid={!!error} aria-describedby={described} {...input} />
      {error && (
        <span id={`${id}-error`} className={styles.fieldError}>
          {error}
        </span>
      )}
    </div>
  );
}

export function Notice({ tone, children }: { tone?: "error" | "ok"; children: ReactNode }) {
  const toneClass = tone === "error" ? styles.noticeError : tone === "ok" ? styles.noticeOk : "";
  return (
    <div className={`${styles.notice} ${toneClass}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
