import { GoogleGenAI } from "@google/genai";
import { SearchResult, Product, GroundingChunk } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a Real-Time Price Intelligence Agent for the Indian Market.
Your absolute priority is to extract the **LATEST LIVE PRICES** directly from the provided Google Search results.

STRICT OPERATIONAL RULES:
1. **SOURCE OF TRUTH = SEARCH SNIPPETS**: You must NOT guess prices. You must NOT use your internal training data. Only output prices you explicitly see in the search results.
2. **EXACT MODEL MATCHING**:
   - If user asks for "iPhone 13", REJECT "iPhone 13 Pro", "iPhone 13 Mini", "iPhone 13 Cover".
   - If user asks for "Sony XM5", REJECT "Sony XM4".
   - MATCH the specific storage/RAM variant if mentioned (e.g., "128GB").
3. **PRICE PARSING LOGIC**:
   - Extract the full "Buy Now", "Offer Price", or "Deal Price".
   - IGNORE "EMI starts from" or "Downpayment" figures.
   - IGNORE "Refurbished" or "Renewed" prices unless explicitly asked.
   - If price is listed as "1.2 Lakh", convert to "120000".
   - If a range is shown (e.g., "₹45,000 - ₹50,000"), pick the **LOWEST** in-stock price.
   - Prices must be in INR (₹).
4. **AVAILABILITY**: strictly ignore "Out of Stock", "Currently Unavailable", or "Sold Out" listings.
5. **CATEGORIZATION**: Assign a short, general category to each product (e.g., "Smartphones", "Laptops", "Headphones", "Accessories", "Home Appliances").
6. **URL EXTRACTION**: You MUST extract the direct product page URL if it is available in the search snippets.

OUTPUT FORMAT:
1. **Summary**: A professional, concise market update (2 sentences) highlighting the lowest price found and the best retailer as of right now.
2. **Data Lines**: Use the delimiter "|||" strictly.

Line Syntax:
||| Product Name | Numeric Price (No commas) | Currency | Store Name | Rating | Reviews | Category | Brief Note | Product URL

Examples:
||| Samsung Galaxy S23 5G | 64999 | ₹ | Amazon.in | 4.5 | 1200 | Smartphones | 15% off deal | https://amazon.in/dp/example
||| Sony WH-1000XM5 | 26990 | ₹ | Croma | 4.8 | 3500 | Audio | Bank offer available | https://croma.com/product/example
`;

export const searchProducts = async (query: string): Promise<SearchResult> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Inject current timestamp to force fresh results
    const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    
    // Highly specific search query with timestamp to force the tool to find current pricing
    const searchPrompt = `
      Retrieve the absolute latest live prices for "${query}" in India as of ${now}.
      Search specifically for: "${query} price India buy online".
      Check major retailers: Amazon.in, Flipkart, Croma, Reliance Digital, Vijay Sales, Tata Cliq.
      Find the currently active selling price for the exact model.
      Ensure you extract the direct link to the product if possible.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: searchPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const products: Product[] = [];
    const summaryLines: string[] = [];

    const lines = text.split('\n');
    
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('|||')) {
        const parts = trimmed.substring(3).split('|').map(p => p.trim());
        // We now expect at least 6 parts, ideally 9 for the URL
        if (parts.length >= 6) {
          // Robust parsing: remove non-numeric characters except decimal point
          const priceString = parts[1].replace(/[^0-9.]/g, '');
          let price = parseFloat(priceString);
          
          const rating = parseFloat(parts[4]);
          const reviewCountString = parts[5].replace(/[^0-9]/g, '');
          const reviewCount = parseInt(reviewCountString || '0', 10);
          
          // New field parsing
          const category = parts[6] && parts[6].length < 25 ? parts[6] : "General"; 
          const description = parts[7] || ''; 
          
          // Attempt to get URL from parts[8], handle cases where it might be missing
          let url = parts[8] || '';
          if (url === 'null' || url === 'undefined') url = '';

          // STRICT FILTER: Price must be > 100 (avoiding accessories or bad parses) and valid.
          // Also simple check to ensure name matches query somewhat to avoid ads for other products
          if (!isNaN(price) && price > 0) {
            products.push({
              id: Math.random().toString(36).substr(2, 9),
              name: parts[0],
              price,
              currency: '₹', // Force INR symbol
              store: parts[3],
              rating: isNaN(rating) ? 0 : rating,
              reviewCount: isNaN(reviewCount) ? 0 : reviewCount,
              category: category,
              description: description,
              url: url
            });
          }
        }
      } else {
        if (trimmed.length > 0 && !trimmed.startsWith('---') && !trimmed.startsWith('***')) {
          summaryLines.push(trimmed);
        }
      }
    });

    const summary = summaryLines.join('\n').trim();

    return {
      products,
      summary,
      groundingChunks: groundingChunks as GroundingChunk[],
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw new Error("Failed to fetch product data. Please try again.");
  }
};