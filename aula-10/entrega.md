# Entrega — Aula 10: Terraform Automatizado e CD Pipelines

**Aluno:** Fernanda Rosa Novais Tavares
**RA:** 4025109
**Data:** [preencher na entrega]

## Repositório

- URL: https://github.com/fehhnovais/unifaat-devops-portfolio (pasta `aula-10/`)

## Evidências

Marque cada item **somente depois** de executar e ter a evidência em mãos.

- [ ] Workflow `terraform-plan.yml` postando o plan como comentário no PR
- [ ] Workflow `terraform-apply.yml` aplicando no merge para main
- [ ] Autenticação na AWS via credenciais temporárias de sessão do Lab (secrets)
- [ ] Pipeline CD completo: lint → test → build → push (ECR) → deploy
- [ ] Deploy Recreate via SSH na EC2 (login ECR antes do pull)
- [ ] Health check pós-deploy funcionando
- [x] `gitops-cd-analise.md` preenchido
- [ ] Screenshots (plan no PR, apply após merge, pipeline CD verde, health check)

## Arquivos principais

- Workflows (executam na raiz): `.github/workflows/terraform-plan-aula10.yml`,
  `terraform-apply-aula10.yml`, `cd-aula10.yml`
- Cópias de referência: `aula-10/.github/workflows/`
- Terraform: `aula-10/terraform/`
- API e testes: `aula-10/technova-api/`
- Análise: `aula-10/gitops-cd-analise.md`
- Rollback: `aula-10/docs/runbook-rollback.md`

## Evidência do Pipeline Rodando

[Cole aqui o link da execução do workflow ou os screenshots de `aula-10/screenshots/`]
