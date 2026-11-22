import os
import re
import json

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PRODUCTS_PATH = os.path.join(BASE_DIR, "products.json")

with open(PRODUCTS_PATH, "r", encoding="utf-8") as f:
    PRODUCTS = json.load(f)


def parse_query(query: str):
    query = query.lower().strip()

    budget = None
    budget_match = re.search(r"(under|below|less than|tak|within|budget)\s*₹?\s*(\d+)", query)
    if not budget_match:
        budget_match = re.search(r"₹\s*(\d+)", query)
        if budget_match:
            budget = int(budget_match.group(1))
    else:
        budget = int(budget_match.group(2))

    clean = re.sub(r"(under|below|less than|tak|within|budget|₹|\d+|rs\.?|rupees)", "", query)
    clean = re.sub(r"\s+", " ", clean).strip()

    return clean, budget


def search_products(query: str):
    keyword, budget = parse_query(query)

    results = []
    for p in PRODUCTS:
        name = p.get("name", "").lower()
        category = p.get("category", "").lower()
        brand = p.get("brand", "").lower()
        price = p.get("price", 0)

        keyword_match = True
        if keyword:
            words = keyword.split()
            keyword_match = all(
                (w in name or w in category or w in brand)
                for w in words
            )

        budget_match = True
        if budget is not None:
            budget_match = price <= budget

        if keyword_match and budget_match:
            results.append(p)

    results = sorted(results, key=lambda x: x.get("price", 0))
    return results


def recommend_products(products, requirements):
    """Filter and rank products from structured Gemini AI requirements."""
    if not requirements:
        return sorted(products, key=lambda x: (-x.get("rating", 0), x.get("price", 0)))

    category = (requirements.get("category") or "").lower().strip()
    max_budget = requirements.get("maximum_budget")
    purpose = (requirements.get("purpose") or "").lower().strip()
    prefs = [str(p).lower() for p in (requirements.get("important_preferences") or [])]

    filtered = []
    for p in products:
        p_cat = p.get("category", "").lower()
        p_price = p.get("price", 0)
        if category and category not in p_cat and p_cat not in category:
            continue
        if max_budget is not None and p_price > max_budget:
            continue
        filtered.append(p)

    if not filtered:
        filtered = list(products)

    def score(p):
        text = f"{p.get('name', '')} {p.get('description', '')}".lower()
        bonus = 0
        if purpose and purpose in text:
            bonus += 2
        for pref in prefs:
            if any(tok in text for tok in pref.split() if len(tok) > 2):
                bonus += 1
        return (-bonus, -p.get("rating", 0), p.get("price", 0))

    return sorted(filtered, key=score)
