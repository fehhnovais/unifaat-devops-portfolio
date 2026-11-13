output "instance_id" {
  description = "ID da instância EC2"
  value       = aws_instance.api.id
}

output "public_ip" {
  description = "IP público da EC2 (use como secret EC2_HOST do pipeline CD)"
  value       = aws_instance.api.public_ip
}

output "api_url" {
  description = "URL base da API"
  value       = "http://${aws_instance.api.public_ip}:${var.api_port}"
}

output "health_url" {
  description = "URL do health check"
  value       = "http://${aws_instance.api.public_ip}:${var.api_port}/health"
}

output "ssh_command" {
  description = "Comando SSH (a chave é a labsuser.pem do Learner Lab)"
  value       = "ssh -i labsuser.pem ec2-user@${aws_instance.api.public_ip}"
}
