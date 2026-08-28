import { describe, expect, it } from "vitest";
import { availablePrices, retailerName } from "./api";

describe("price helpers", () => {
  it("filters invalid prices and sorts cheapest first", () => {
    const result = availablePrices({ id: "1", name: "Γάλα", retailer_prices: [{ price: 2.3 }, { price: 0 }, { price: 1.7 }] });
    expect(result.map((item) => item.price)).toEqual([1.7, 2.3]);
  });

  it("uses the most descriptive retailer name", () => {
    expect(retailerName({ retailer: "code", retailer_display_name: "Κατάστημα" })).toBe("Κατάστημα");
  });
});
