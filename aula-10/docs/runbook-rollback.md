# Runbook de Rollback — TechNova API (aula-10)

Use quando um deploy foi concluído, mas a versão nova apresenta erro, ou quando o
health check do pipeline falhou e a versão anterior já foi removida (Recreate).

> **Status:** procedimento escrito a partir do fluxo do pipeline. Execute-o uma vez
> no seu Learner Lab e registre a evidência (saída dos comandos ou print) antes de
> entregar.

## Pré-requisitos

- Learner Lab aberto (as credenciais da sessão não podem ter expirado)
- Chave `labsuser.pem` e o IP da EC2 (`terraform output public_ip`)
- Região `us-east-1`

## 1. Descobrir qual tag voltar

No seu computador, com o AWS CLI usando as credenciais atuais do Lab:

```bash
aws ecr describe-images --repository-name technova-api --region us-east-1 \
  --query 'sort_by(imageDetails,&imagePushedAt)[-5:].[imageTags[0],imagePushedAt]' \
  --output table
```

Escolha a tag `sha-XXXXXXX` da **versão anterior estável**. O commit correspondente
é o `XXXXXXX`.

Para ver qual versão está rodando agora:

```bash
curl http://<EC2_HOST>:3000/health   # campo "version"
```

## 2. Conectar na EC2

```bash
ssh -i labsuser.pem ec2-user@<EC2_HOST>
```

## 3. Subir a versão anterior

Dentro da EC2. O **login no ECR vem antes do pull**, senão o pull falha com
`no basic auth credentials`:

```bash
REGISTRY=<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
TAG=sha-XXXXXXX            # tag escolhida no passo 1

aws ecr get-login-password --region us-east-1 \
  | docker login --username AWS --password-stdin "$REGISTRY"

docker stop technova-api || true
docker rm technova-api || true
docker pull "$REGISTRY/technova-api:$TAG"
docker run -d --name technova-api --restart unless-stopped \
  -p 3000:3000 -e APP_VERSION="$TAG" "$REGISTRY/technova-api:$TAG"
```

## 4. Validar

```bash
curl -fsS http://localhost:3000/health
```

A resposta deve ter `"status":"ok"` e `"version":"sha-XXXXXXX"` igual à tag do
rollback. Confirme também de fora: `curl http://<EC2_HOST>:3000/health`.

## 5. Tornar o rollback definitivo (GitOps)

O rollback manual deixa a EC2 diferente da `main`. Para não ser sobrescrito no
próximo deploy, reverta o commit problemático:

```bash
git revert <SHA_DO_COMMIT_RUIM>
git push origin main        # dispara o pipeline CD com o código corrigido
```

## Problemas comuns

| Sintoma | Causa provável | Solução |
|---------|----------------|---------|
| `no basic auth credentials` no pull | Login no ECR não foi feito | Rode o `docker login` do passo 3 |
| `token has expired` / `ExpiredToken` | Sessão do Lab expirou | Reabra o Lab e atualize os secrets e o AWS CLI |
| `manifest unknown` | A tag não existe no ECR | Confira as tags no passo 1 |
| `permission denied` no docker | Sessão SSH anterior ao `usermod` | Saia e entre de novo no SSH |
| Health check não responde de fora | Porta 3000 fechada no Security Group | Confira o SG `technova-aula10-sg` |
