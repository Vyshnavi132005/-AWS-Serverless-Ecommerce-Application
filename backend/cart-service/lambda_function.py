
import json
import os
import boto3
from decimal import Decimal

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["CARTS_TABLE"])


def decimal_to_number(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    raise TypeError(f"Unsupported data type: {type(value).__name__}")


def response(status, body):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET,PUT,DELETE,OPTIONS"
        },
        "body": json.dumps(body, default=decimal_to_number)
    }


def lambda_handler(event, context):
    try:
        method = event.get("requestContext", {}).get(
            "http", {}
        ).get("method", "GET")

        if method == "OPTIONS":
            return response(200, {"message": "CORS successful"})

        user_id = (event.get("pathParameters") or {}).get("userId")

        if not user_id:
            return response(400, {"message": "userId is required"})

        if method == "GET":
            result = table.get_item(Key={"userId": user_id})

            return response(200, result.get("Item", {
                "userId": user_id,
                "items": []
            }))

        if method == "PUT":
            body = json.loads(event.get("body") or "{}")
            items = body.get("items", [])

            if not isinstance(items, list):
                return response(400, {
                    "message": "items must be a list"
                })

            table.put_item(Item={
                "userId": user_id,
                "items": items
            })

            return response(200, {
                "message": "Cart updated successfully",
                "userId": user_id,
                "items": items
            })

        if method == "DELETE":
            table.delete_item(Key={"userId": user_id})

            return response(200, {
                "message": "Cart cleared",
                "userId": user_id
            })

        return response(405, {
            "message": "Method not allowed"
        })

    except Exception as error:
        print("Cart service error:", str(error))

        return response(500, {
            "message": "Internal server error"
        })
