# API do site do cliente

Este site é só para o **locatário**. A locadora usa o `traccar-web`; o servidor não deixa um
locatário entrar por lá nem um usuário da locadora entrar por aqui.

Todas as rotas ficam no servidor Traccar (`http://localhost:8082` no Docker local), em `/api`.
Valores em dinheiro vêm em **centavos**; datas em ISO 8601 (UTC).

## Conexão com o servidor

O navegador só fala com este site: `src/app/api/[...path]/route.ts` repassa `/api` para o servidor
Traccar (`TRACCAR_URL`, padrão `http://localhost:8082`), então não há CORS.

O Traccar guarda a sessão no cookie `JSESSIONID`. O navegador separa cookies pelo host, não pela
porta: com o painel da locadora e este site no mesmo host, um login derrubava a sessão do outro.
Por isso o repasse troca o nome: o navegador guarda a sessão do locatário em `tukanos_cliente`, e
o `JSESSIONID` do painel nunca vai ao servidor por aqui.

Em desenvolvimento o site roda na porta **3001** (`npm run dev`), e o servidor monta os links dos
emails com `customer.url` (`CUSTOMER_URL` no `docker/docker-compose.yml`).

## Conta

| Método | Rota | Uso |
|---|---|---|
| `POST` | `/api/customer/session` | Login. Corpo `application/x-www-form-urlencoded`: `email`, `password`. Devolve o perfil. `401`: email ou senha errados. `403`: o usuário não é locatário. |
| `DELETE` | `/api/customer/session` | Logout. |
| `GET` | `/api/customer` | Perfil do locatário logado. `401` sem sessão: use para saber se está logado. |
| `POST` | `/api/password/reset` | "Esqueci minha senha". Corpo form: `email`. Sempre `200`; se o email for de um locatário, ele recebe o link deste site. |
| `POST` | `/api/password/update` | Define a senha. Corpo form: `token`, `password`. |

### Página `/definir-senha`

O convite e o email de "esqueci minha senha" abrem `<customer.url>/definir-senha?token=...`.
A página pede a nova senha e envia `token` e `password` para `POST /api/password/update`;
depois leva para o login. O link vale 7 dias.

## Locações

| Método | Rota | Uso |
|---|---|---|
| `GET` | `/api/customer/overview` | Tela inicial: locações ativas e agendadas, total devido (`balance`), situação (`overdue`, `due`, `current`, `paid`) e próximo vencimento. |
| `GET` | `/api/customer/rentals?status=` | Locações, mais novas primeiro, com veículo e situação do pagamento. `status`: `scheduled`, `active`, `finished`, `cancelled`. |
| `GET` | `/api/customer/rentals/{id}` | Detalhe, com o resumo: dias, km, franquia, excedente, atraso. |
| `GET` | `/api/customer/rentals/{id}/statement` | Extrato: lançamentos, cobranças pendentes, parcelas e totais. |
| `GET` | `/api/customer/rentals/{id}/position` | Última posição da moto; só enquanto a locação está ativa (`404` fora disso). |

### Pagamento online

`GET /api/customer/rentals` e `/rentals/{id}` trazem `onlinePayment`: a locadora tem conta de
recebimento ativa e o locatário pode pagar por aqui.

| Método | Rota | Uso |
|---|---|---|
| `POST` | `/api/customer/rentals/{id}/charges` | Gera o Pix. Corpo JSON `{"installment": n}` para adiantar a parcela mais antiga em aberto, ou `{}` para o saldo devido agora. O valor é calculado pelo servidor. Uma cobrança pendente do mesmo valor é reaproveitada. |
| `GET` | `/api/customer/charges/{id}` | Situação da cobrança (`pending`, `paid`, `expired`, `cancelled`). Enquanto pendente, o servidor confere no provedor (no máximo a cada 5 s). |

Quando a cobrança fica `paid`, o pagamento já entrou no extrato da locação.

Uma locação de outro locatário responde `404`. Qualquer outra rota da API responde `403` para
um locatário.
