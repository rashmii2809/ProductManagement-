
export interface Product {

  id?: number;

  title: string;
  price: number;
  description: string;
  category: string;
  thumbnail: string;

  // Additional DummyJSON properties
  brand?: string;
  rating?: number;
  stock?: number;

  // Other optional product information
  discountPercentage?: number;
  tags?: string[];
  images?: string[];
  sku?: string;
  availabilityStatus?: string;
}
