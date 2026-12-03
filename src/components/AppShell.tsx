"use client";

import type { ReactNode } from "react";
import type { Profile } from "@/lib/api";
import { useProfile } from "@/lib/session";
import { Header, ui } from "./ui";
import styles from "./app.module.css";

/** Telas do locatário logado: cabeçalho com "Sair" e o conteúdo só depois de saber quem é. */
export default function AppShell({ children }: { children: (profile: Profile) => ReactNode }) {
  const { profile, logout } = useProfile();
  return (
    <>
      <Header>
        {profile && (
          <button type="button" className={ui.headerLink} onClick={logout}>
            Sair
          </button>
        )}
      </Header>
      <main className={`${ui.frame} ${styles.main}`}>
        {profile ? children(profile) : <p className={ui.loading}>Carregando...</p>}
      </main>
    </>
  );
}
