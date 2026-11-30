
import json
import os
import boto3
from decimal import Decimal

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["PRODUCTS_TABLE"])


def decimal_to_number(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    raise TypeError


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET,OPTIONS"
        },
        "body": json.dumps(body, default=decimal_to_number)
    }


def lambda_handler(event, context):
    try:
        method = event.get("httpMethod", "GET")

        if method == "OPTIONS":
            return response(200, {"message": "CORS preflight successful"})

        if method != "GET":
            return response(405, {"message": "Method not allowed"})

        product_id = (
            event.get("pathParameters") or {}
        ).get("productId")

        if product_id:
            result = table.get_item(
                Key={"productId": product_id}
            )

            product = result.get("Item")

            if not product:
                return response(404, {"message": "Product not found"})

            return response(200, product)

        result = table.scan()
        products = result.get("Items", [])

        return response(200, {
            "count": len(products),
            "products": products
        })

    except Exception as error:
        print("Product service error:", str(error))
        return response(500, {"message": "Internal server error"})
