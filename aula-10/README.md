# Aula 10 — Terraform Automatizado (GitOps) e CD Pipeline

- **Aluno:** Fernanda Rosa Novais Tavares
- **RA:** 4025109

Infraestrutura gerenciada por Pull Request e deploy contínuo de uma API Node.js
numa EC2, usando o AWS Academy Learner Lab.

## Estrutura

```
aula-10/
├── technova-api/          # API Express + testes Jest + ESLint
├── Dockerfile             # Multi-stage (contexto de build: technova-api/)
├── terraform/             # EC2 + Security Group (backend S3 + DynamoDB)
│   ├── provider.tf  main.tf  variables.tf  outputs.tf
├── .github/workflows/     # CÓPIAS de referência dos workflows (veja a nota abaixo)
├── docs/runbook-rollback.md
├── gitops-cd-analise.md   # Análise crítica (fluxo GitOps, OIDC, Recreate, etc.)
├── screenshots/           # Evidências (veja screenshots/README.md)
└── entrega.md             # Rascunho do entrega.md do PR da disciplina
```

> **Onde os workflows realmente rodam.** O GitHub só executa workflows em
> `.github/workflows/` na **raiz do repositório**. Os arquivos que rodam são
> `terraform-plan-aula10.yml`, `terraform-apply-aula10.yml` e `cd-aula10.yml`
> lá. As cópias em `aula-10/.github/workflows/` (`terraform-plan.yml`,
> `terraform-apply.yml`, `cd.yml`) existem para atender à estrutura do enunciado,
> como já foi feito na aula-09.

## Os três workflows

| Workflow | Gatilho | O que faz |
|----------|---------|-----------|
| `terraform-plan` | PR para `main` alterando `aula-10/terraform/*.tf` | fmt, init, validate, plan; comenta o plan no PR |
| `terraform-apply` | Push na `main` alterando `aula-10/terraform/*.tf` | init + `apply -auto-approve` |
| `cd` | Push na `main` alterando `aula-10/technova-api/**` | lint, test, build, push (ECR), deploy Recreate via SSH, health check |

## Como reproduzir

### 1. Pré-requisitos

1. Learner Lab ativo e AWS CLI configurado com as credenciais da sessão.
2. Bucket S3 e tabela DynamoDB `technova-terraform-locks` do state remoto, criados
   pelo `aula-05/backend` (`terraform apply` lá).
3. Repositório no GitHub com o código desta pasta e dos workflows da raiz.

### 2. Secrets do repositório

*Settings → Secrets and variables → Actions → New repository secret*

| Secret | Valor |
|--------|-------|
| `AWS_ACCESS_KEY_ID` | Do painel *AWS Details* do Lab |
| `AWS_SECRET_ACCESS_KEY` | Idem |
| `AWS_SESSION_TOKEN` | Idem |
| `TF_STATE_BUCKET` | Nome do bucket S3 do state |
| `EC2_USER` | `ec2-user` |
| `EC2_HOST` | IP da EC2 (disponível só depois do passo 4) |
| `EC2_SSH_KEY` | Conteúdo completo da `labsuser.pem` |

As credenciais do Lab **expiram a cada sessão**: atualize os três primeiros secrets
sempre que reabrir o Lab.

### 3. Testar a autenticação

Antes de tudo, confirme que as credenciais funcionam (dica do enunciado):

```bash
aws sts get-caller-identity
```

### 4. Fluxo GitOps (Terraform)

```bash
git checkout -b feature/aula-10-gitops-cd
# altere algo em aula-10/terraform/ e abra um PR para a main
```

1. O workflow `terraform-plan` comenta o plan no PR. Tire o print.
2. Faça o merge. O `terraform-apply` cria a EC2. Tire o print.
3. Pegue o IP: log do apply (resumo do job) ou `terraform output public_ip`.
   Cadastre-o no secret `EC2_HOST`.

### 5. Fluxo CD

Altere algo em `aula-10/technova-api/` e dê push na `main` (ou rode o workflow
manualmente em *Actions → CD Aula 10 → Run workflow*). O pipeline roda
lint → test → build-push → deploy. Tire os prints do pipeline verde e do health check.

### 6. Verificar

```bash
curl http://<EC2_HOST>:3000/health
```

### 7. Destruir (obrigatório ao terminar)

Recursos esquecidos geram custo. Veja a seção de destroy abaixo.

## Desenvolvimento local

```bash
cd aula-10/technova-api
npm ci
npm run lint
npm test
npm start                      # http://localhost:3000/health

# Imagem (a partir da raiz do repositório)
docker build -f aula-10/Dockerfile -t technova-api:local aula-10/technova-api
docker run --rm -p 3000:3000 technova-api:local
```

## Destruir tudo

A trava `ALLOW_DESTROY` protege o pipeline, então a destruição é feita por um
humano, conscientemente, a partir da pasta do Terraform:

```bash
cd aula-10/terraform
terraform init -backend-config="bucket=<BUCKET>"
terraform destroy
```

Depois apague o repositório ECR `technova-api` (e as imagens), esvazie o bucket de
state se não for mais usar e confirme no console que nada ficou ligado.

## Limitações conhecidas

- Sem OIDC: o Lab não permite OIDC provider nem roles IAM.
- SSH aberto ao mundo: runners do GitHub têm IP dinâmico.
- O `docker build` e a execução real dos workflows dependem do Learner Lab; veja
  `gitops-cd-analise.md` para a análise completa.
