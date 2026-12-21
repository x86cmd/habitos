# Hábitos

Rastreador de hábitos mensal para celular e desktop, em português. É um app web instalável (PWA), sem dependências nem etapa de build.

- Crie, renomeie, reordene e exclua hábitos.
- Toque no quadrado para alternar: feito, fiz o mínimo, não fiz.
- No desktop aparece o mês inteiro; no celular, uma semana por vez.
- Total por hábito e notas de cada mês.
- Impressão em uma folha A4 paisagem.

## Rodar

```bash
npm start
```

Abra http://localhost:8080. Para os testes: `npm test`.

## Dados

Tudo fica no navegador de cada aparelho; não há servidor nem sincronização. Para levar os dados a outro aparelho, use **Salvar backup** e **Abrir backup** (abrir substitui os dados que estiverem lá).

## Instalar

O app precisa estar em um endereço HTTPS para ser instalado no celular e funcionar sem internet. Depois, no Chrome use **Instalar app**; no iPhone, no Safari, **Compartilhar → Adicionar à Tela de Início**.
