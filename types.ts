export interface Product {
  id: string;
  name: string;
  price: number;
  currency: string;
  store: string;
  rating: number;
  reviewCount: number;
  category: string;
  description?: string;
  url?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface SearchResult {
  products: Product[];
  summary: string;
  groundingChunks: GroundingChunk[];
}

export enum SortOption {
  PRICE_ASC = 'Price: Low to High',
  PRICE_DESC = 'Price: High to Low',
  RATING_DESC = 'Rating: High to Low',
}

export type SearchState = 'idle' | 'loading' | 'success' | 'error';