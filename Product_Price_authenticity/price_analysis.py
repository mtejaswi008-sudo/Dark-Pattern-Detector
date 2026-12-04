
def calculate_discount(original_price, selling_price):
    if original_price <= 0 or selling_price < 0:
        return None

    discount = (
        (original_price - selling_price) / original_price
    ) * 100

    return round(discount, 2)


def compare_prices(claimed_price, reference_price):
    if claimed_price <= 0 or reference_price <= 0:
        return None

    difference = abs(claimed_price - reference_price)

    percentage_difference = (
        difference / reference_price
    ) * 100

    return round(percentage_difference, 2)


if __name__ == "__main__":
    original = 5000
    selling = 2999
    reference = 3500

    print("Discount:", calculate_discount(original, selling), "%")
    print("Price difference:", compare_prices(original, reference), "%")
