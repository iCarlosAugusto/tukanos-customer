import { plateOf } from "@/lib/format";
import styles from "./vehicle.module.css";

/** Bandeirinha da placa Mercosul, no canto direito da faixa azul. */
function Flag() {
  return (
    <svg className={styles.flag} viewBox="0 0 14 10" aria-hidden="true">
      <rect width="14" height="10" rx="1" fill="#009b3a" />
      <path d="M7 1.4 12.3 5 7 8.6 1.7 5Z" fill="#fedf00" />
      <circle cx="7" cy="5" r="1.9" fill="#002776" />
    </svg>
  );
}

/**
 * O veículo da locação. Quando o nome é uma placa, ele aparece como placa Mercosul; senão, como
 * nome simples. `small` é a versão das listas.
 */
export default function Vehicle({ name, model, small }: { name?: string; model?: string; small?: boolean }) {
  const plate = plateOf(name);
  return (
    <span className={`${styles.vehicle} ${small ? styles.small : ""}`}>
      {plate ? (
        <span className={styles.plate} aria-label={`Placa ${plate.split("").join(" ")}`}>
          <span className={styles.plateBand} aria-hidden="true">
            BRASIL
            <Flag />
          </span>
          <span className={styles.plateNumber}>{plate}</span>
        </span>
      ) : (
        <span className={styles.name}>{name ?? "Veículo"}</span>
      )}
      {model && <span className={styles.model}>{model}</span>}
    </span>
  );
}
