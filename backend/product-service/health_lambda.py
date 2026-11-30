
import json


def lambda_handler(event, context):
    return {
        "statusCode": 200,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET,OPTIONS"
        },
        "body": json.dumps({
            "application": "ShopEasy",
            "service": "Product Service",
            "status": "Healthy",
            "message": "ShopEasy API is running successfully"
        })
    }
