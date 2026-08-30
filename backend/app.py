from flask import Flask, jsonify, request
from flask_cors import CORS
from ai_agent import understand_query
from recommendation import recommend_products
import json
import os


app = Flask(__name__)


# ================================
# CORS CONFIGURATION
# ================================

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173"
            ]
        }
    }
)


# ================================
# LOAD PRODUCTS
# ================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PRODUCTS_PATH = os.path.join(BASE_DIR, "products.json")


with open(PRODUCTS_PATH, "r", encoding="utf-8") as file:
    products = json.load(file)


print(f"Loaded {len(products)} products.")


# ================================
# HOME ENDPOINT
# ================================

@app.route("/")
def home():

    return jsonify({
        "message": "ShopGenie AI Backend is running!"
    })


# ================================
# SIMPLE POST TEST
# ================================

@app.route("/api/test", methods=["POST"])
def test():

    print("TEST ENDPOINT RECEIVED", flush=True)

    return jsonify({
        "message": "POST request is working!"
    })


# ================================
# NORMAL SEARCH ENDPOINT
# ================================

@app.route("/api/search", methods=["GET"])
def search():

    query = request.args.get("q", "").lower()

    results = []

    for product in products:

        category = product["category"].lower()
        name = product["name"].lower()
        description = product["description"].lower()

        if (
            category in query
            or any(word in name for word in query.split())
            or any(word in description for word in query.split())
        ):
            results.append(product)

    # If nothing matches, return all products
    if not results:
        results = products

    return jsonify({
        "query": query,
        "products": results
    })


# ================================
# AI SEARCH ENDPOINT
# ================================

@app.route("/api/ai-search", methods=["POST"])
def ai_search():

    print("AI SEARCH ENDPOINT HIT", flush=True)

    data = request.get_json(silent=True)

    if not data:

        return jsonify({
            "success": False,
            "error": "No JSON data received."
        }), 400

    user_query = data.get("query", "").strip()

    if not user_query:

        return jsonify({
            "success": False,
            "error": "Please enter a shopping query."
        }), 400

    try:

        # -------------------------------
        # STEP 1: AI QUERY UNDERSTANDING
        # -------------------------------

        print(
            "AI request received:",
            user_query,
            flush=True
        )

        requirements = understand_query(user_query)

        print(
            "AI requirements:",
            requirements,
            flush=True
        )


        # -------------------------------
        # STEP 2: PRODUCT RECOMMENDATION
        # -------------------------------

        print(
            "STARTING PRODUCT RECOMMENDATION",
            flush=True
        )

        recommended_products = recommend_products(
            products,
            requirements
        )

        print(
            "PRODUCT RECOMMENDATION FINISHED",
            flush=True
        )

        print(
            "Products found:",
            len(recommended_products),
            flush=True
        )


        # -------------------------------
        # STEP 3: SEND RESPONSE
        # -------------------------------

        return jsonify({

            "success": True,

            "query": user_query,

            "requirements": requirements,

            "products": recommended_products

        })


    except Exception as e:

        print(
            "ERROR:",
            str(e),
            flush=True
        )

        return jsonify({

            "success": False,

            "error": str(e)

        }), 500


# ================================
# START SERVER
# ================================

if __name__ == "__main__":

    print(
        "ShopGenie backend starting...",
        flush=True
    )

    print(
        "Products loaded:",
        len(products),
        flush=True
    )

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
