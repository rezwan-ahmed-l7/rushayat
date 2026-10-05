export type ProductAvailability = "AVAILABLE" | "UNAVAILABLE" | "REQUESTABLE";

export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
}

export interface CatalogProduct {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  has_variations: boolean;
  base_price: number;
  offer_price: number | null;
  availability_status: ProductAvailability;
  display_love_count: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface CatalogVariation {
  id: string;
  product_id: string;
  name: string;
  color: string | null;
  size: string | null;
  price: number;
  offer_price: number | null;
  description: string | null;
  availability: ProductAvailability;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CatalogImage {
  id: string;
  product_id: string;
  variation_id: string | null;
  storage_path: string;
  sort_order: number;
  is_primary: boolean;
  alt_text: string;
  created_at: string;
}

export interface CatalogProductDetails extends CatalogProduct {
  category: CatalogCategory;
  variations: CatalogVariation[];
  images: CatalogImage[];
}
