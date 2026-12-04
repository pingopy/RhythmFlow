# RhythmFlow

Jogo de ritmo no navegador, no estilo *Guitar Hero*, que gera as notas a partir de **qualquer música**. Projeto de portfólio que une **Game Dev**, **Full Stack** e **QA**.

> **Status:** MVP em construção. Esta versão inicial traz a base do backend, a engine de timing, o plano de testes e o pipeline de CI.

## Ideia

1. O jogador envia um `.mp3`/`.wav` (ou usa uma faixa demo livre de direitos).
2. O sistema detecta batidas e picos de energia e gera um *beatmap* determinístico (JSON).
3. O jogo exibe 4 pistas (`D`, `F`, `J`, `K`) sincronizadas pelo relógio do áudio.
4. A pontuação vai para um ranking por música, validado no servidor.

## Arquitetura

| Camada | Tecnologia | Responsabilidade |
| :--- | :--- | :--- |
| `backend/` | Python, FastAPI, Pydantic | API REST, validação de scores, ranking e (futuro) geração de beatmap |
| `frontend/` | TypeScript, Canvas, Web Audio API | Engine do jogo, janelas de acerto, combo e HUD |
| `e2e/` | Playwright (TypeScript) | Testes de ponta a ponta e de contrato da API |
| `.github/workflows/` | GitHub Actions | CI executando todas as suítes a cada push |

## Como rodar

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Documentação interativa em `http://127.0.0.1:8000/docs`.

### Testes

```bash
# Backend
cd backend && pytest

# Engine de timing
cd frontend && npm install && npm test

# E2E / API
cd e2e && npm install && npx playwright test
```

## Qualidade

A estratégia de testes, a pirâmide e os cenários estão em [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

## Roadmap do MVP

- [x] API com health check, envio de score e ranking
- [x] Engine de timing (`perfect`, `good`, `miss`)
- [x] CI com GitHub Actions
- [ ] Upload de `.mp3`/`.wav` e geração de beatmap (3 dificuldades)
- [ ] Tela jogável em Canvas com combo e precisão
- [ ] Faixa demo incluída
- [ ] Persistência do ranking em banco de dados
- [ ] Testes E2E jogando a faixa demo

## Licença

MIT
