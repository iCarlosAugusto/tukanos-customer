# Área do cliente: direção visual

Quem usa: o locatário da moto, quase sempre no celular e muitas vezes na rua, no sol.
O que precisa resolver: "estou em dia? quanto pago e quando? onde está a moto?", e pagar com Pix.

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Asfalto | `#1E2226` | Texto e, como superfície, só onde há estrada |
| Concreto | `#ECEEED` | Fundo da página |
| Branco placa | `#FFFFFF` | A folha de cada locação, campos, painel do Pix |
| Azul Mercosul | `#003399` | Ações e a faixa da placa |
| Faixa amarela | `#FFC20E` | Faixa central da estrada e foco do teclado |
| Vermelho | `#B3261E` | Atraso (na pista, `#FF6B5E`) |
| Verde | `#14704A` | Em dia, parcela paga |

O âmbar (`#E0A100` na luz, `#8A5D00` no texto) marca o que vence hoje.

## Tipo

Uma família só, Archivo (variável), usando a largura como voz:
- títulos em Archivo larga (`wdth` 125), peso 800, entrelinha apertada;
- texto em Archivo normal, 16px, entrelinha 1.5; escala 13 / 15 / 17 / 21 / 28;
- placa e código Pix em Archivo estreita (`wdth` 72).
Números sempre tabulares. Nada de rótulos em maiúsculas; só a placa, que é assim de verdade.

## Layout

Celular: uma coluna. Cada locação é uma folha branca de borda a borda, com a estrada no alto.

```
Tukanos                              Sair
Olá, Hugo
● Você tem R$ 150,00 em atraso.
Próximo pagamento: R$ 320,00 em 28 nov.
█ 14 nov                         14 dez █   estrada de borda a borda
█ ───────────────────────────────────── █
█ ━━━━━━━━🏍 ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─  █
█ ─────────Hoje──────────────────────── █
[BRASIL|RTA4F21]  Honda CG 160 Fan          a placa presa na beira da pista
Dia 13 de 30. Faltam 18 dias.
Km rodados ............ 1.240 de 3.000 km
▓▓▓▓▓▓░░░░░░░░░                             franquia usada
Em atraso ........................ R$ 150,00
[ Pagar R$ 150,00 ]  [ Onde está a moto ]
```

Computador: na inicial, a situação e as locações anteriores à esquerda, as locações em aberto
à direita. No detalhe, a moto à esquerda e os pagamentos à direita. Telas de acesso: painel de
asfalto com a estrada à esquerda, formulário à direita (no celular, o painel fica em cima).

## Princípios

- A estrada é o único elemento marcante: o período da locação visto de cima, com as linhas de
  bordo brancas, a faixa amarela contínua no que já foi rodado e tracejada no que falta, a moto
  no dia de hoje e os vencimentos cruzando a pista como um pedágio. O asfalto só aparece onde
  há estrada; o resto da página é claro, para ler no sol.
- A placa Mercosul fica presa na beira da pista, como na traseira da moto, e só quando o nome
  do veículo é uma placa de verdade.
- As parcelas repetem a estrada em pé: ponto verde e linha contínua no que foi pago, tracejado
  no que falta.
- Frases curtas no lugar de painéis: "Você tem R$ 150,00 em atraso" antes de números soltos.
- Erros dizem o que fazer. Movimento só uma vez (a moto chegando ao dia de hoje) e para
  responder a uma ação.
