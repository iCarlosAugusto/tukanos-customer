import { plateOf } from "@/lib/format";
import styles from "./vehicle.module.css";

/**
 * O veículo da locação. Quando o nome é uma placa, ele aparece como placa Mercosul; senão, como
 * nome simples.
 */
export default function Vehicle({ name, model }: { name?: string; model?: string }) {
  const plate = plateOf(name);
  return (
    <span className={styles.vehicle}>
      {plate ? (
        <span className={styles.plate} aria-label={`Placa ${plate.split("").join(" ")}`}>
          <span className={styles.plateBand} aria-hidden="true">
            BRASIL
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
