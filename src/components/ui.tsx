"use client";

import Link from "next/link";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import styles from "./ui.module.css";

export { styles as ui };

export function Band({ children }: { children?: ReactNode }) {
  return (
    <header className={styles.band}>
      <div className={`${styles.column} ${styles.bandInner}`}>
        <Link href="/" className={styles.brand}>
          Tukanos
        </Link>
        {children}
      </div>
    </header>
  );
}

export function AuthShell({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <>
      <Band />
      <main className={`${styles.column} ${styles.auth}`}>
        <h1 className={styles.authTitle}>{title}</h1>
        {lead && <p className={styles.lead}>{lead}</p>}
        {children}
      </main>
    </>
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
