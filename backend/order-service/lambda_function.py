
import json
import os
import boto3
import uuid
from decimal import Decimal
from datetime import datetime, timezone

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["ORDERS_TABLE"])


def decimal_to_number(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    raise TypeError(f"Unsupported type: {type(value).__name__}")


def response(status, body):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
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

        if method == "POST":
            body = json.loads(
                event.get("body") or "{}",
                parse_float=Decimal
            )

            user_id = body.get("userId")
            items = body.get("items", [])

            if not user_id:
                return response(400, {"message": "userId is required"})

            if not isinstance(items, list) or not items:
                return response(400, {"message": "Order items are required"})

            total = Decimal("0")

            for item in items:
                price = Decimal(str(item.get("price", 0)))
                quantity = int(item.get("quantity", 1))

                if price < 0 or quantity < 1:
                    return response(400, {"message": "Invalid price or quantity"})

                total += price * quantity

            order = {
                "orderId": str(uuid.uuid4()),
                "userId": user_id,
                "items": items,
                "total": total,
                "status": "PLACED",
                "createdAt": datetime.now(timezone.utc).isoformat()
            }

            table.put_item(Item=order)

            return response(201, {
                "message": "Order placed successfully",
                "order": order
            })

        if method == "GET":
            order_id = (event.get("pathParameters") or {}).get("orderId")

            if not order_id:
                return response(400, {"message": "orderId is required"})

            result = table.get_item(Key={"orderId": order_id})
            order = result.get("Item")

            if not order:
                return response(404, {"message": "Order not found"})

            return response(200, {"order": order})

        return response(405, {"message": "Method not allowed"})

    except Exception as error:
        print("Order service error:", str(error))
        return response(500, {"message": "Internal server error"})
