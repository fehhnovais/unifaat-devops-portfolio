# GitOps e CD Pipeline — Análise | Fernanda Rosa Novais Tavares (RA 4025109)

Este documento explica as decisões do projeto da aula-10: infraestrutura gerenciada
por Pull Request (Terraform GitOps) e deploy contínuo com health check.

## 1. Fluxo GitOps: por que plan no PR e apply no merge

A regra do CTO é que nenhum humano roda Terraform e nenhum deploy é manual. O Git
passa a ser a única porta de entrada para mudar a infraestrutura.

| Momento | Workflow | O que acontece | Por quê |
|---------|----------|----------------|---------|
| Abrir/atualizar PR | `terraform-plan.yml` | `fmt -check`, `init`, `validate`, `plan`; o plan vira comentário no PR | O revisor vê o impacto **antes** de aprovar. Se o plan falha, o PR fica vermelho e não deve ser mergeado |
| Merge na `main` | `terraform-apply.yml` | `init` + `apply -auto-approve` | Só o que foi revisado e aprovado chega à AWS. O histórico do Git vira o histórico de mudanças |

Decisões que sustentam o fluxo:

- **Estado remoto (S3 + DynamoDB).** O runner do Actions é descartável. Com state
  local, cada execução começaria do zero e tentaria recriar tudo. O backend é
  *parcial*: o nome do bucket entra por `-backend-config` a partir do secret
  `TF_STATE_BUCKET`, então não fica fixo no código.
- **Lock no DynamoDB** impede dois applies simultâneos. O workflow ainda usa
  `concurrency` sem cancelar o apply em andamento, para nunca interromper uma
  escrita de state no meio.
- **Comentário único e atualizado.** O plan usa um marcador HTML no comentário; a
  cada novo push o mesmo comentário é editado, em vez de poluir o PR.
- **Trava de destroy.** O plan conta recursos com ação `delete`. No PR o comentário
  mostra um aviso. No merge, o apply **falha** se houver destroy e a variável de
  repositório `ALLOW_DESTROY` não for `true`. Destruir fica sendo uma decisão
  explícita e rastreável.
- **Filtro de paths.** Os workflows só disparam quando `.tf`/`.tfvars` de
  `aula-10/terraform/` mudam, evitando execuções inúteis.

## 2. Autenticação no Learner Lab

O AWS Academy Learner Lab entrega credenciais **temporárias**: `AWS_ACCESS_KEY_ID`,
`AWS_SECRET_ACCESS_KEY` e `AWS_SESSION_TOKEN`. As três ficam como GitHub Secrets e
são passadas para `aws-actions/configure-aws-credentials@v4`. Elas expiram quando a
sessão do Lab termina, então é preciso atualizar os secrets a cada sessão. Um erro
`token has expired` indica exatamente isso.

| Secret | Uso |
|--------|-----|
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN` | Credenciais de sessão (Terraform e ECR) |
| `TF_STATE_BUCKET` | Bucket S3 do state remoto |
| `EC2_HOST` | IP público da EC2 (output `public_ip` do Terraform) |
| `EC2_USER` | `ec2-user` |
| `EC2_SSH_KEY` | Conteúdo da `labsuser.pem` |

**Por que OIDC seria o ideal em produção.** Com OIDC, o GitHub Actions troca um
token assinado por credenciais de curta duração de uma role IAM, sem nenhuma chave
guardada no repositório. Isso elimina a rotação manual de chaves e o risco de
vazamento, e permite restringir a role por repositório e branch. **O Lab não permite
isso:** não é possível criar OIDC provider nem roles IAM. Por isso este projeto usa
as credenciais de sessão e **não** inclui `oidc.tf`. Mesmo assim, o risco é reduzido
porque as credenciais expiram sozinhas.

Pelo mesmo motivo, a EC2 usa o `LabInstanceProfile` já existente (em vez de criar
uma role) para conseguir fazer `docker pull` do ECR.

## 3. Estratégia de deploy: Recreate

Sequência executada por SSH na EC2: login no ECR, `docker stop`, `docker rm`,
`docker pull` da imagem com tag SHA, `docker run`, e health check.

| Prós | Contras |
|------|---------|
| Simples de entender e depurar | **Downtime** entre o `stop` e o novo container responder |
| Não exige recursos extras (uma EC2, um container) | Sem verificação antes de tirar a versão antiga do ar |
| Evita duas versões concorrendo na mesma porta ou no mesmo banco | Se a versão nova falha, a antiga já foi removida (exige rollback) |

**Quando usar:** ambientes de desenvolvimento e homologação, sistemas que toleram
uma breve parada, ou mudanças que não permitem duas versões rodando juntas (por
exemplo, migrações de schema incompatíveis). Para zero downtime, as próximas aulas
trazem Blue-Green e Canary.

O **health check** tem retry (10 tentativas, 5 s) dentro da EC2 e uma segunda
verificação de fora, do runner até `http://EC2_HOST:3000/health`, que confere se a
`version` retornada é a tag recém-publicada. Se nenhuma passa, o job falha e o
pipeline fica vermelho.

## 4. Continuous Delivery vs Continuous Deployment

| | Continuous Delivery | Continuous Deployment |
|---|---|---|
| Definição | Todo commit gera um artefato pronto para produção, mas **a liberação exige aprovação humana** | Todo commit aprovado nos testes vai para produção **automaticamente** |
| Portão final | Manual (clique/aprovação) | Nenhum; os testes automatizados são o portão |
| Risco | Menor, com custo de velocidade | Exige testes e monitoramento muito confiáveis |

Neste projeto o pipeline é **Continuous Deployment** para o ambiente do Lab: o push
na `main` passa por lint, testes e build e faz o deploy sozinho. O job `deploy`
usa o GitHub Environment `aws-learner-lab`; basta configurar *required reviewers*
nas configurações do repositório para transformá-lo em **Continuous Delivery**, com
aprovação manual antes do deploy.

## 5. Rollback

O procedimento passo a passo está em [`docs/runbook-rollback.md`](docs/runbook-rollback.md).
Em resumo: cada imagem é publicada com a tag `sha-XXXXXXX`, então voltar é subir a
tag anterior, fazendo o login no ECR antes do `pull`. Isso só é possível porque o
pipeline nunca usa apenas `latest`.

## 6. Limitações e melhorias

| Limitação | Melhoria possível |
|-----------|-------------------|
| Credenciais temporárias exigem atualizar secrets a cada sessão | OIDC + role IAM fora do Lab |
| SSH aberto a `0.0.0.0/0`, pois os runners têm IP dinâmico | Self-hosted runner numa VPC, ou SSM Session Manager sem porta 22 |
| Recreate gera downtime | Blue-Green ou Canary (aulas 11 e 12) |
| Uma única EC2, sem load balancer | ALB com health check e Auto Scaling |
| Sem testes de infra (Terraform) | `tflint`, `checkov` e Infracost no plan |
| `apply -auto-approve` re-planeja no momento do apply | Aplicar o plano salvo (`terraform apply tfplan`) |
| Imagens antigas acumulam no ECR | Lifecycle policy (já existe um modelo na aula-09) |
| Sem observabilidade além do `/health` | Logs no CloudWatch e alarmes |

## 7. Itens de excelência (bônus) implementados

- [x] Plan detecta destroy; o apply exige `ALLOW_DESTROY=true`
- [x] Comentário do PR atualizado, não duplicado
- [x] Deploy rastreável: a tag `sha-XXXXXXX` é injetada em `APP_VERSION` e aparece no `/health`
- [x] Notificação de deploy como comentário no commit
- [x] `terraform fmt -check` no workflow de plan
- [x] GitHub Environment `aws-learner-lab` (basta ligar *required reviewers*)
- [ ] Cost estimation (Infracost)
- [ ] Workflow separado de destroy
