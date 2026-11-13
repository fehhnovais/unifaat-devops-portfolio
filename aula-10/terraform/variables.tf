variable "aws_region" {
  description = "Região AWS (o Learner Lab opera em us-east-1)"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Prefixo usado nos nomes dos recursos"
  type        = string
  default     = "technova"
}

variable "ra" {
  description = "RA do aluno (tag Owner)"
  type        = string
  default     = "4025109"
}

variable "instance_type" {
  description = "Tipo da instância EC2 (Free Tier)"
  type        = string
  default     = "t2.micro"
}

variable "key_name" {
  description = "Key pair existente. No Learner Lab o par padrão se chama vockey (labsuser.pem)"
  type        = string
  default     = "vockey"
}

variable "instance_profile_name" {
  description = "Instance profile existente no Lab. O Lab não permite criar roles IAM; LabInstanceProfile dá à EC2 acesso ao ECR"
  type        = string
  default     = "LabInstanceProfile"
}

variable "availability_zones" {
  description = "AZs aceitas para a subnet da EC2 (evita AZs sem suporte a t2.micro)"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "allowed_ssh_cidr" {
  description = "CIDR com acesso SSH. Os runners do GitHub têm IP dinâmico, por isso o padrão é aberto (limitação documentada)"
  type        = string
  default     = "0.0.0.0/0"
}

variable "api_port" {
  description = "Porta da API"
  type        = number
  default     = 3000
}
