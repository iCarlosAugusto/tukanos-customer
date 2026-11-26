# Área do cliente: direção visual

Quem usa: o locatário da moto, quase sempre no celular e muitas vezes na rua.
O que precisa resolver: "estou em dia? quanto pago e quando? onde está a moto?".

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Asfalto | `#23272B` | Texto e a faixa da estrada |
| Concreto | `#E6E8E9` | Fundo da página |
| Branco placa | `#FFFFFF` | Superfícies (formulários, locação) |
| Azul Mercosul | `#003399` | Ações e a faixa da placa |
| Faixa amarela | `#FFC20E` | Faixa central da estrada e foco do teclado |
| Vermelho | `#B3261E` | Atraso |
| Verde | `#1B6B45` | Em dia |

## Tipo

Uma família só, Archivo (variável), usando a largura como voz:
- títulos e valores em Archivo larga (`wdth` 125), peso 800;
- texto em Archivo normal, 16px, entrelinha 1.5;
- placa em Archivo estreita (`wdth` 75), 700, maiúsculas da própria placa.
Números sempre tabulares.

## Layout

Coluna única alinhada à esquerda, até 34rem, também no computador.

```
Tukanos                        Sair
Olá, Hugo
Você está em dia.  Próximo: R$ 450,00 em 5 dez.

[BRASIL|ABC1D23]  Honda CG 160
███ estrada: início ── moto hoje ── fim ███
12 nov                              12 dez
Km rodados ........... 1.240 de 3.000 km
Próximo pagamento .... R$ 450,00 em 5 dez
Ver pagamentos     Onde está a moto
```

## Princípios

- A estrada é o único elemento marcante: o período da locação desenhado como asfalto,
  com a faixa amarela tracejada, a moto no dia de hoje e os vencimentos marcados.
  O resto fica quieto: sem cartões repetidos, sem sombras, sem rótulos em maiúsculas.
- O nome do veículo vira placa Mercosul só quando ele é uma placa de verdade.
- Frases curtas no lugar de painéis: "Você tem R$ 150,00 em atraso" antes de números soltos.
- Erros dizem o que fazer. Movimento só para responder a uma ação.
