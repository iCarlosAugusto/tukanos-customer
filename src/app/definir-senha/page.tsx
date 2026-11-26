import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/ui";
import SetPasswordForm from "./SetPasswordForm";

export const metadata: Metadata = { title: "Criar senha" };

// Aberta pelo link do convite e do "esqueci minha senha": /definir-senha?token=...
export default function SetPasswordPage() {
  return (
    <Suspense fallback={<AuthShell title="Criar senha">{null}</AuthShell>}>
      <SetPasswordForm />
    </Suspense>
  );
}
