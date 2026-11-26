"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError, api, type Profile } from "./api";

/**
 * Perfil do locatário logado. Sem sessão (401) ou com um acesso que não é de locatário (403),
 * leva para a tela de entrar.
 */
export function useProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    api.profile().then(setProfile, (error) => {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        router.replace("/entrar");
      }
    });
  }, [router]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      router.replace("/entrar");
    }
  }, [router]);

  return { profile, logout };
}

/** Carrega dados da API quando `enabled`. */
export function useLoad<T>(load: () => Promise<T>, enabled = true) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let active = true;
    load().then(
      (value) => {
        if (active) {
          setData(value);
          setError(null);
        }
      },
      (failure: Error) => active && setError(failure),
    );
    return () => {
      active = false;
    };
    // `load` muda a cada render; a busca acontece ao montar e quando `enabled` liga.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return { data, error };
}
