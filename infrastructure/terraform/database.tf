
resource "aws_dynamodb_table" "products" {
  name         = "shopeasy-products"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "productId"

  attribute {
    name = "productId"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  tags = {
    Name        = "ShopEasy Products"
    Environment = "Development"
    Project     = "Serverless Ecommerce"
  }
}
