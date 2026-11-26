import type { InstallmentStatus, PaymentStatus, RentalStatus } from "./api";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const km = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });
const fullDate = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric" });
const dateTime = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatMoney = (cents: number) => money.format(cents / 100);

export const formatKm = (meters: number) => `${km.format(meters / 1000)} km`;

// "5 de dez." vira "5 dez": mais curto na tela do celular.
export const formatShortDate = (iso: string) => shortDate.format(new Date(iso)).replace(" de ", " ").replace(".", "");

export const formatDate = (iso: string) => fullDate.format(new Date(iso)).replaceAll(" de ", " ").replace(".", "");

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso)).replace(" de ", " ").replace(".", "");

export const rentalStatusText: Record<RentalStatus, string> = {
  scheduled: "Agendada",
  active: "Em andamento",
  finished: "Encerrada",
  cancelled: "Cancelada",
};

export const paymentStatusText: Record<PaymentStatus, string> = {
  overdue: "Em atraso",
  due: "A pagar",
  current: "Em dia",
  paid: "Quitada",
};

export const installmentStatusText: Record<InstallmentStatus, string> = {
  paid: "Paga",
  upcoming: "A vencer",
  due: "Vence hoje",
  overdue: "Atrasada",
};

export const entryTypeText: Record<string, string> = {
  rent: "Aluguel",
  extraDistance: "Km excedente",
  fee: "Taxa",
  discount: "Desconto",
  payment: "Pagamento",
  refund: "Devolução de valor",
  deposit: "Caução recebida",
  depositRefund: "Caução devolvida",
  depositApplied: "Caução usada no pagamento",
  reversal: "Estorno",
};

export const paymentMethodText: Record<string, string> = {
  pix: "Pix",
  card: "Cartão",
  cash: "Dinheiro",
  other: "Outro",
};

// Placa Mercosul (ABC1D23) ou antiga (ABC1234), com ou sem hífen.
export function plateOf(name?: string): string | null {
  const value = name?.toUpperCase().replace(/[\s-]/g, "") ?? "";
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(value) ? value : null;
}
