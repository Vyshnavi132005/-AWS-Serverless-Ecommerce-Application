# 🛒 ShopEasy – AWS Serverless E-Commerce Application

A cloud-based e-commerce application built using AWS serverless services, frontend technologies, Python and Terraform.

ShopEasy provides an online shopping experience where users can explore products, manage their shopping carts and place orders.

The project demonstrates how to build and deploy a scalable, serverless e-commerce application on AWS using Infrastructure as Code (IaC).

---

## 📌 Project Overview

ShopEasy is designed using a serverless architecture to reduce infrastructure management and improve scalability.

The application separates the frontend, backend services and cloud infrastructure.

**Key functionalities:**
- Product listing and browsing
- Product categories
- Shopping cart management
- Order processing
- Serverless backend APIs
- Cloud-based frontend hosting
- Automated infrastructure provisioning using Terraform

---

## 🏗️ Architecture

The application follows a serverless architecture.

**Application flow:**

1. Users access the ShopEasy website through a browser.
2. The frontend is hosted using Amazon S3.
3. Amazon CloudFront distributes frontend content.
4. API Gateway receives application API requests.
5. AWS Lambda executes backend business logic.
6. Amazon DynamoDB stores application data.

### AWS Services Used

| AWS Service | Purpose |
|---|---|
| Amazon S3 | Frontend hosting and storage |
| Amazon CloudFront | Content delivery |
| Amazon API Gateway | API management |
| AWS Lambda | Serverless backend execution |
| Amazon DynamoDB | NoSQL database |
| AWS IAM | Roles and permissions |
| Terraform | Infrastructure provisioning |

*The architecture describes the intended application flow; check the Terraform configuration for the exact deployed resources.*

---

## 🛠️ Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Python
- AWS Lambda

**Cloud & DevOps**
- Amazon Web Services (AWS)
- Terraform
- AWS CLI
- Git and GitHub

---

## 📂 Project Structure

```text
AWS-Serverless-Ecommerce-Application/
│
├── backend/
│   ├── cart-service/
│   │   ├── lambda_function.py
│   │   └── cart-service.zip
│   │
│   ├── order-service/
│   │   ├── lambda_function.py
│   │   └── order-service.zip
│   │
│   └── product-service/
│       ├── lambda_function.py
│       ├── health_lambda.py
│       └── product-service.zip
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   └── app.js
│   │
│   └── index.html
│
├── infrastructure/
│   ├── iam/
│   │   ├── cart-lambda-policy.json
│   │   ├── order-lambda-policy.json
│   │   ├── product-lambda-policy.json
│   │   └── lambda-trust-policy.json
│   │
│   └── terraform/
│       ├── main.tf
│       ├── database.tf
│       └── .terraform.lock.hcl
│
├── screenshots/
│
├── cart-test.json
├── order-test.json
├── product-response.json
├── products.json
│
├── .gitignore
├── LICENSE
└── README.md
```

---

# 🚀 Step-by-Step Deployment Guide

## Step 1: Clone the Repository

Install Git and clone the project.

```bash
git clone https://github.com/Vyshnavi132005/-AWS-Serverless-Ecommerce-Application.git
```

Navigate into the project directory:

```bash
cd -AWS-Serverless-Ecommerce-Application
```

## Step 2: Configure AWS CLI

Install AWS CLI and configure your AWS credentials.

```bash
aws configure
```

Provide:

- AWS Access Key ID
- AWS Secret Access Key
- Default region: `us-east-1`
- Output format: `json`

Verify the configuration:

```bash
aws sts get-caller-identity
```

**Security:** Never upload AWS credentials, access keys or secret keys to GitHub.

## Step 3: Explore the Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Open `index.html` in a browser to inspect the website locally.

Frontend files:
- `index.html` – Website structure
- `css/style.css` – Website styling
- `js/app.js` – Frontend functionality

## Step 4: Understand the Backend Services

The backend contains three independent Lambda services.

**Product Service**
- Handles product-related operations.
- Retrieves product information.
- Supports product browsing.

**Cart Service**
- Handles shopping cart operations.
- Manages cart-related requests.

**Order Service**
- Handles order-related operations.
- Processes order requests.

Each service contains its Python Lambda function and deployment ZIP package.

## Step 5: Configure Terraform

Navigate to the Terraform directory:

```bash
cd infrastructure/terraform
```

Initialize Terraform:

```bash
terraform init
```

Validate the configuration:

```bash
terraform validate
```

Review the infrastructure configuration:

```bash
terraform plan
```

Apply the configuration:

```bash
terraform apply
```

Type `yes` when prompted after reviewing the proposed changes.

**Note:** Configure any required variables and AWS resources before deployment. Verify the Terraform configuration and resource dependencies before applying.

## Step 6: Deploy and Configure the Frontend

Deploy the frontend files to the configured S3 bucket.

Example:

```bash
aws s3 sync ../../frontend s3://YOUR-FRONTEND-BUCKET-NAME
```

If CloudFront is configured, invalidate its cache:

```bash
aws cloudfront create-invalidation --distribution-id YOUR-DISTRIBUTION-ID --paths "/*"
```

## Step 7: Verify Backend and Database

Check your Lambda functions:

```bash
aws lambda list-functions --region us-east-1
```

Check DynamoDB tables:

```bash
aws dynamodb list-tables --region us-east-1
```

Verify that the required API Gateway endpoints and Lambda integrations are configured.

## Step 8: Test the Application

Test the following application functionalities:

- Website loading
- Product listing
- Product category browsing
- Adding products to cart
- Updating cart items
- Placing orders
- Backend API responses
- Database operations

Use the JSON test files included in the repository for relevant API testing.

---

## 🧪 Testing

Sample test files:

| File | Purpose |
|---|---|
| `cart-test.json` | Cart API testing |
| `order-test.json` | Order API testing |
| `product-response.json` | Product response validation |
| `products.json` | Product data |

Use AWS CLI, API Gateway endpoints or an API testing tool to validate the backend operations.

---

## 🔐 Security Best Practices

- Follow the principle of least privilege with IAM policies.
- Never commit AWS credentials.
- Store sensitive configuration outside source control.
- Avoid uploading Terraform state files.
- Keep `.terraform` directories out of GitHub.
- Use appropriate permissions for S3 buckets.
- Secure API endpoints and backend integrations.

---

## 🧹 Infrastructure Cleanup

After completing testing, remove the AWS resources created by Terraform if they are no longer required.

Navigate to the Terraform directory:

```bash
cd infrastructure/terraform
```

Review the destruction plan:

```bash
terraform plan -destroy
```

Destroy the infrastructure:

```bash
terraform destroy
```

Review the resources carefully before confirming.

**Warning:** This may permanently delete application infrastructure and data. Back up anything you need before destroying resources.

---

## 📸 Project Screenshots

The `screenshots/` directory contains visual evidence of the application and AWS deployment.

Examples:
- Website homepage
- API Gateway configuration
- Lambda functions
- DynamoDB tables
- CloudFront distribution
- S3 buckets
- IAM roles
- Order confirmation

---

## 🎯 Key Learnings

Through this project, I gained practical exposure to:

- Building a serverless application using AWS.
- Developing backend services using Python and AWS Lambda.
- Hosting frontend applications using Amazon S3.
- Working with Amazon DynamoDB.
- Managing APIs through API Gateway.
- Understanding CloudFront content delivery.
- Provisioning AWS infrastructure using Terraform.
- Managing source code using Git and GitHub.
- Understanding cloud deployment workflows.

---

## 👩‍💻 Author

**Vyshnavi Srikakulam**

B.Tech – Computer Science and Engineering | 2026

Interested in AWS Cloud Engineering, DevOps and Infrastructure as Code.

GitHub: https://github.com/Vyshnavi132005

---

## ⭐ Acknowledgement

This project represents my hands-on learning journey in AWS Cloud and Infrastructure as Code.

Building ShopEasy helped me understand how frontend applications, backend services, databases and cloud infrastructure work together to deliver a serverless application.

**Learning by building. Improving through practice. Growing in Cloud Engineering.**
