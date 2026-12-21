# Hábitos

Rastreador de hábitos mensal para celular e desktop: https://x86cmd.github.io/habitos/

- Crie, renomeie, reordene e exclua hábitos.
- Toque no quadrado para alternar: feito, fiz o mínimo, não fiz.
- No desktop aparece o mês inteiro; no celular, uma semana por vez.
- Total por hábito e notas de cada mês.
- Impressão em folha A4 paisagem.

## Stack

Expo 57, React 19, TypeScript e React Native Web. Testes com Jest e Testing Library.

## Rodar

Requer Node 22.13 ou mais novo.

```bash
npm install
npm start
```

## Antes de entregar

```bash
npm run typecheck && npm run format:check && npm run lint && npm run test:ci
```

O mesmo roda no GitHub Actions a cada PR. O push na `main` publica no GitHub Pages.

Padrões de código, commits, review e uso do quadro: [CONTRIBUTING.md](CONTRIBUTING.md).

## Estrutura

```
src/
├── components/ui/               # peças genéricas (Button, Toast, ...)
├── components/features/habits/  # peças do domínio (HabitGrid, HabitCell, ...)
├── screens/                     # telas
├── contexts/                    # estado global (hábitos, tema)
├── hooks/
├── services/                    # armazenamento, backup, impressão, service worker
├── helpers/ e utils/            # funções puras
├── styles/ e types/
└── test/                        # apoio aos testes
```

Cada item tem a própria pasta, com `index.ts(x)` e `__tests__/`. Imports entre pastas usam alias (`@components/...`, `@utils/...`).

## Dados

Tudo fica no aparelho; não há servidor nem sincronização. Para levar os dados a outro aparelho, use **Salvar backup** e **Abrir backup** (abrir substitui os dados que estiverem lá).

Imprimir e backup só existem na web, por enquanto.
