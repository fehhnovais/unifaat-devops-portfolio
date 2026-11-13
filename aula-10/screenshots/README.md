# Screenshots obrigatórios

Estas imagens só podem ser geradas depois de rodar os workflows no seu repositório
com o Learner Lab ativo. Salve-as nesta pasta com **exatamente** estes nomes:

| Arquivo | O que mostrar |
|---------|---------------|
| `plan-pr-comment.png` | O plan postado como comentário no Pull Request |
| `apply-success.png` | O workflow `Terraform Apply` verde após o merge (com o resumo dos outputs) |
| `cd-pipeline-green.png` | O pipeline `CD Aula 10` completo: lint → test → build-push → deploy |
| `health-check-pass.png` | O log do job de deploy com o health check passando (`Health check OK`) |

Dicas:

- Esconda qualquer secret ou token que apareça na tela.
- No print do plan, deixe visível o número do PR e o aviso `Plan: X to add`.
- No print do health check, mostre o `"version":"sha-XXXXXXX"` retornado.

Quando as quatro imagens existirem, marque os itens no `entrega.md`.
