# Tukanos: área do cliente

Site do locatário: entrar, criar ou redefinir a senha, acompanhar a locação, os pagamentos e onde
está a moto. A locadora usa o `traccar-web`.

## Rodar localmente

1. Suba o servidor e o Mailpit: `docker compose up -d` em `../docker`.
2. Aqui: `npm install` e `npm run dev`. O site abre em http://localhost:3001.

O site repassa `/api` para o servidor Traccar (`TRACCAR_URL`, padrão `http://localhost:8082`).
Os emails de convite e de senha ficam no Mailpit, em http://localhost:8025, e abrem
`/definir-senha` neste site (`CUSTOMER_URL` no compose).

## Telas

| Rota | O que faz |
|---|---|
| `/entrar` | Login do locatário |
| `/esqueci-senha` | Pede o link para criar uma nova senha |
| `/definir-senha?token=` | Cria a senha pelo link do email (convite ou redefinição) |
| `/` | Situação dos pagamentos e as locações em aberto |
| `/locacoes/[id]` | Locação: período, km, onde está a moto, parcelas e histórico |

Rotas da API em [API.md](API.md); direção visual em [DESIGN.md](DESIGN.md).
