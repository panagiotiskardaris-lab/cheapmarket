export interface RetailerPrice {
  retailer?: string;
  retailer_display_name?: string;
  retailer_name?: string;
  price?: number;
  price_normalized?: number;
  is_discount?: boolean;
  discount_percentage?: number | null;
  last_updated?: string | null;
}

export interface Product {
  id: string;
  name: string;
  brand?: string | null;
  category?: string | null;
  image_url?: string | null;
  unit?: string | null;
  unit_quantity?: number | null;
  retailer_prices?: RetailerPrice[];
}

export interface SearchResponse {
  products: Product[];
  total: number;
}
