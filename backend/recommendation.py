def recommend_products(products, requirements):

    category = requirements.get("category", "").lower()
    budget = requirements.get("maximum_budget")

    matching_products = []

    for product in products:

        # Category matching
        if category and category not in product["category"].lower():
            continue

        # Budget matching
        if budget:
            if product["price"] > budget:
                continue

        matching_products.append(product)

    # If nothing matches, return products from the same category
    if not matching_products:

        for product in products:
            if category in product["category"].lower():
                matching_products.append(product)

    # Sort by rating first, then lower price
    matching_products.sort(
        key=lambda product: (
            -product["rating"],
            product["price"]
        )
    )

    return matching_products