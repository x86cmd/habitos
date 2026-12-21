# Como contribuir

Regras mínimas do projeto. Se uma delas atrapalhar mais do que ajudar, mude aqui, num PR.

## Fluxo

1. Pegue um card no [quadro](https://github.com/users/x86cmd/projects/3) e mova para **In Progress**.
2. Crie uma branch a partir da `main` atualizada.
3. Abra um PR. A CI roda sozinha.
4. Revise com o checklist abaixo e teste no celular.
5. Faça o merge com **squash**. O push na `main` publica o site.

## Branches

Tipo e assunto, em inglês: `feat/weekly-goal`, `fix/week-total`, `docs/contributing`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/pt-br/), em inglês, no imperativo, com até 72 caracteres e sem ponto final:

```
<tipo>(<escopo opcional>): <resumo>
```

| Tipo | Quando usar |
|---|---|
| `feat` | Funcionalidade nova para quem usa |
| `fix` | Correção de bug |
| `refactor` | Mudança no código sem mudar o comportamento |
| `test` | Só testes |
| `docs` | Só documentação |
| `ci` | GitHub Actions |
| `chore` | Dependências, configuração e o resto |

Exemplos:

- `feat(habits): add weekly goal`
- `fix(backup): keep notes when restoring`

Com o squash, o título do PR vira o commit da `main`, então ele segue o mesmo formato. Se o motivo da mudança não for óbvio, explique no corpo.

## Código

- **Uma pasta por item**, com `index.ts(x)` e `__tests__/` ao lado.
- **Imports entre pastas usam alias**: `@components/...`, `@utils/...`.
- **Regra de negócio fica em `utils/` ou `helpers/`**, em funções puras. Componente mostra e repassa.
- **Navegador, arquivos e armazenamento ficam em `services/`.**
- **Nomes**: componentes em `PascalCase`; hooks, utils e services em `camelCase`.
- **Log** com `createLogger`, nunca `console` direto.
- **Todo `catch` trata o erro**: registra, avisa a pessoa ou repassa.
- **Acessibilidade**: tudo que é tocável tem papel e nome (`accessibilityRole`, `accessibilityLabel`).

### Dados salvos

Os hábitos existem só no aparelho de quem usa; se quebrarem, não há como recuperar.

- Não mude a chave `habitos` do armazenamento.
- Mudou o formato? Continue lendo o antigo, com um teste que prove isso.

## Testes

- Descrições em inglês, dizendo o comportamento: `restores a removed habit with its history on undo`.
- Teste o que a pessoa vê e faz, não detalhes internos.
- Todo bug corrigido ganha um teste que falharia sem a correção.
- Cobertura mínima: 95% em `utils` e `helpers`, 85% em `services`, 80% no geral.

Antes de abrir o PR:

```bash
npm run typecheck && npm run format:check && npm run lint && npm run test:ci
```

## Review

- Um assunto por PR, de preferência com até 400 linhas (sem contar o `package-lock.json`).
- Não faça merge com a CI vermelha.
- Leia o diff inteiro no GitHub, mesmo sendo seu. Com calma, de preferência em outro momento.

Checklist:

- [ ] Faz o que o card pede, e só isso
- [ ] Tem teste para o comportamento novo ou corrigido
- [ ] Funciona no celular e no desktop, nos temas claro e escuro
- [ ] Preserva os dados de quem já usa o app
- [ ] Os nomes e o código dão para entender sem explicação

## Quadro

| Coluna | O card entra aqui quando |
|---|---|
| To Do | Está descrito e pode ser começado |
| Blocked | Depende de algo de fora; anote o quê |
| In Progress | A branch foi criada |
| In Review | O PR está aberto e a CI passou |
| Testing | O checklist de review está completo e o teste no celular começou |
| Reproved Test | O teste achou um problema; volta para In Progress |
| Ready to Deploy | O teste passou e falta só o merge |
| Production Release | O PR foi mesclado e o site foi conferido |
