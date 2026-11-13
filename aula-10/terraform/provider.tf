terraform {
  required_version = ">= 1.5"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Backend S3 PARCIAL. O nome do bucket não fica no código: o workflow passa
  #   terraform init -backend-config="bucket=$TF_STATE_BUCKET"
  # O bucket e a tabela DynamoDB são criados antes pelo aula-05/backend.
  # Estado remoto é obrigatório no GitOps: o runner do Actions é efêmero e
  # perderia um state local a cada execução.
  backend "s3" {
    key            = "aula10/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "technova-terraform-locks"
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project   = "TechNova"
      Aula      = "10"
      ManagedBy = "Terraform"
      Owner     = var.ra
    }
  }
}
