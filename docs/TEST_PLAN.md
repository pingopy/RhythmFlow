# Plano de Testes — RhythmFlow

## Objetivo

Garantir que o timing do jogo, a geração de beatmaps e a API de ranking se comportem de forma correta, determinística e segura.

## Estratégia (pirâmide)

| Nível | Ferramenta | Escopo |
| :--- | :--- | :--- |
| Unitário | Vitest | Engine de timing, combo e multiplicador |
| Unitário / API | Pytest + TestClient | Validação de payloads, regras de score e ranking |
| E2E / Contrato | Playwright | API em execução e, futuramente, o jogo no navegador |
| CI | GitHub Actions | Todas as suítes a cada push e pull request |

## Escopo atual

- Janelas de acerto (`perfect`, `good`, `miss`)
- Envio de score e ranking por música
- Health check da API

## Fora de escopo por enquanto

- Geração de beatmap a partir de áudio
- Testes visuais do Canvas
- Testes de carga

## Cenários principais

| ID | Cenário | Tipo | Resultado esperado |
| :--- | :--- | :--- | :--- |
| T-01 | Acerto com diferença de 0 ms | Positivo | `perfect` |
| T-02 | Acerto na borda da janela `perfect` | Borda | `perfect` |
| T-03 | Acerto logo após a janela `perfect` | Borda | `good` |
| T-04 | Acerto fora da janela `good` | Negativo | `miss` |
| T-05 | Atraso e adiantamento com o mesmo delta | Simetria | Mesmo resultado |
| A-01 | Enviar score válido | Positivo | `201` e entrada no ranking |
| A-02 | Soma de acertos diferente do total de notas | Negativo | `422` |
| A-03 | Score acima do máximo possível | Negativo (anti-cheat) | `422` |
| A-04 | Campos obrigatórios ausentes | Negativo | `422` |
| A-05 | Ranking ordenado do maior para o menor score | Positivo | Lista ordenada |
| A-06 | Ranking de música sem scores | Borda | Lista vazia |
| E-01 | `GET /health` com a API em execução | Fumaça | `200` e `status: ok` |

## Critérios de aceite do MVP

1. Todas as suítes passam no CI.
2. Nenhum score inconsistente é aceito pela API.
3. A engine de timing é determinística e independente da renderização.
4. Cada bug corrigido ganha um teste de regressão.
