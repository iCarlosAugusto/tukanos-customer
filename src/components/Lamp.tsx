import type { PaymentStatus } from "@/lib/api";
import styles from "./app.module.css";

/** Luz da situação dos pagamentos: verde em dia, âmbar a pagar, vermelha em atraso. */
export default function Lamp({ status }: { status: PaymentStatus }) {
  const tone = status === "overdue" ? styles.lampOverdue : status === "due" ? styles.lampDue : "";
  return <span className={`${styles.lamp} ${tone}`} aria-hidden="true" />;
}
