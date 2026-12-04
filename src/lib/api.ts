// Chamadas ao servidor Traccar (repassadas pelo next.config.ts). Valores em centavos, distâncias
// em metros e datas em ISO 8601, como o servidor envia.

export type PaymentStatus = "overdue" | "due" | "current" | "paid";
export type RentalStatus = "scheduled" | "active" | "finished" | "cancelled";
export type InstallmentStatus = "paid" | "upcoming" | "due" | "overdue";

export interface Profile {
  driverId: number;
  name: string;
  document?: string;
  phone?: string;
  email?: string;
  licenseNumber?: string;
  licenseExpiration?: string;
}

export interface Overview {
  activeRentals: number;
  scheduledRentals: number;
  balance: number;
  status: PaymentStatus;
  nextDueRentalId: number;
  nextDueTime?: string;
  nextDueAmount: number;
}

export type BillingPeriod = "daily" | "weekly" | "monthly";

export interface Rental {
  id: number;
  status: RentalStatus;
  startTime: string;
  /** Vazio numa locação semanal ou mensal sem data de fim: renova a cada período até a devolução. */
  endTime?: string | null;
  checkoutTime?: string;
  returnTime?: string;
  allowanceType: "unlimited" | "daily" | "total";
  billingPeriod: BillingPeriod;
}

export interface Vehicle {
  id: number;
  name: string;
  model?: string;
  category?: string;
}

export interface Payment {
  rentalId: number;
  balance: number;
  status: PaymentStatus;
  nextDueTime?: string;
  nextDueAmount: number;
}

export interface Summary {
  overdue: boolean;
  live: boolean;
  startPending: boolean;
  days: number;
  distance: number;
  unlimited: boolean;
  allowance: number;
  extraDistance: number;
  extraCost: number;
}

export interface CustomerRental {
  rental: Rental;
  vehicle?: Vehicle;
  payment: Payment;
  summary?: Summary;
  /** A locadora recebe online: o locatário pode pagar por aqui. */
  onlinePayment: boolean;
}

export type ChargeStatus = "pending" | "paid" | "expired" | "cancelled";

export interface Charge {
  id: number;
  rentalId: number;
  /** Parcela que a cobrança paga, ou 0 para o saldo devido agora. */
  installment: number;
  amount: number;
  status: ChargeStatus;
  /** Código Pix copia e cola, enquanto pode ser pago. */
  paymentCode?: string;
  expirationTime?: string;
  paidTime?: string;
}

export interface Installment {
  number: number;
  total: number;
  dueTime: string;
  amount: number;
  paid: number;
  status: InstallmentStatus;
}

export interface Entry {
  id: number;
  type: string;
  amount: number;
  description?: string;
  paymentMethod?: string;
  reversedEntryId?: number;
  entryTime: string;
}

export interface Statement {
  charges: number;
  discounts: number;
  payments: number;
  refunds: number;
  depositHeld: number;
  balance: number;
  entries: Entry[];
  installments: Installment[];
  payment: Payment;
}

export interface Position {
  fixTime: string;
  latitude: number;
  longitude: number;
  speed: number;
  address?: string;
}

// O servidor responde os erros em inglês; aqui viram frases para o locatário.
const messages: Record<string, string> = {
  "Only renters sign in at the customer site":
    "Este acesso é da locadora. Entre pelo painel da locadora.",
  "Customer access only": "Entre com o acesso de locatário.",
  "Email is not configured on the server":
    "O envio de email não está disponível agora. Fale com a locadora.",
  "Customer site URL is not configured on the server":
    "O envio de email não está disponível agora. Fale com a locadora.",
  "Online payment is not available for this rental": "Esta locadora não recebe pagamento online. Combine com ela.",
  "Nothing to pay now": "Não há nada a pagar agora.",
  "Only the oldest open installment can be paid": "Pague primeiro a parcela mais antiga em aberto.",
  "The payment could not be created now. Try again in a few minutes":
    "Não foi possível gerar o Pix agora. Tente de novo em alguns minutos.",
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, { credentials: "same-origin", ...init });
  } catch {
    throw new ApiError(0, "Sem conexão. Confira a internet e tente de novo.");
  }
  if (!response.ok) {
    // Com web.showStackTraces o corpo traz o stack trace: vale a primeira linha, sem o nome da
    // exceção (o traccar-web faz o mesmo).
    const text = (await response.text())
      .split("\n")[0]
      .replace(/^(?:(?:[\w$]+\.)*[\w$]+(?:Exception|Error)?:\s*)+/i, "")
      .trim();
    const message =
      messages[text] ??
      (response.status >= 500
        ? "O servidor não respondeu como devia. Tente de novo em alguns minutos."
        : text || `Erro ${response.status}`);
    throw new ApiError(response.status, message);
  }
  return response;
}

async function json<T>(path: string): Promise<T> {
  return (await request(path)).json() as Promise<T>;
}

const form = (values: Record<string, string>) => ({
  method: "POST",
  body: new URLSearchParams(values),
});

export const api = {
  login: async (email: string, password: string) =>
    (await request("customer/session", form({ email, password }))).json() as Promise<Profile>,
  logout: () => request("customer/session", { method: "DELETE" }),
  requestReset: (email: string) => request("password/reset", form({ email })),
  setPassword: (token: string, password: string) =>
    request("password/update", form({ token, password })),
  profile: () => json<Profile>("customer"),
  overview: () => json<Overview>("customer/overview"),
  rentals: () => json<CustomerRental[]>("customer/rentals"),
  rental: (id: string) => json<CustomerRental>(`customer/rentals/${encodeURIComponent(id)}`),
  statement: (id: string) => json<Statement>(`customer/rentals/${encodeURIComponent(id)}/statement`),
  position: (id: string) => json<Position>(`customer/rentals/${encodeURIComponent(id)}/position`),
  createCharge: async (id: string, installment?: number) =>
    (
      await request(`customer/rentals/${encodeURIComponent(id)}/charges`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(installment ? { installment } : {}),
      })
    ).json() as Promise<Charge>,
  charge: (id: number) => json<Charge>(`customer/charges/${id}`),
};
