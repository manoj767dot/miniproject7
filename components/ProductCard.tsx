import React, { memo } from 'react';
import { Product } from '../types';
import { Star, ArrowUpRight, Tag } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  isBestPrice: boolean;
}

const ProductCard: React.FC<ProductCardProps> = memo(({ product, isBestPrice }) => {
  // Generate a color based on store name for the avatar
  const getStoreInitial = (name: string) => name.charAt(0).toUpperCase();
  const getStoreStyle = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('amazon')) return 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-orange-200';
    if (n.includes('flipkart')) return 'bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-blue-200';
    if (n.includes('croma')) return 'bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-teal-200';
    if (n.includes('reliance')) return 'bg-gradient-to-br from-red-500 to-red-700 text-white shadow-red-200';
    if (n.includes('tata')) return 'bg-gradient-to-br from-gray-800 to-black text-white shadow-gray-300';
    if (n.includes('jio')) return 'bg-gradient-to-br from-blue-600 to-red-600 text-white shadow-blue-200';
    
    // Generic fallback based on hash
    const colors = [
      'bg-gradient-to-br from-indigo-400 to-indigo-600 text-white',
      'bg-gradient-to-br from-purple-400 to-purple-600 text-white',
      'bg-gradient-to-br from-pink-400 to-pink-600 text-white'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className={`group relative flex flex-col p-6 rounded-3xl transition-all duration-300 hover:-translate-y-1 ${
        isBestPrice 
            ? 'glass-panel bg-white/80 border-indigo-200 ring-1 ring-indigo-500/20 shadow-glow' 
            : 'glass bg-white/50 hover:bg-white/80 shadow-soft hover:shadow-card-hover border-white/40'
    }`}>
      
      {isBestPrice && (
        <div className="absolute top-0 right-0 transform translate-x-2 -translate-y-2 z-10">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg shadow-indigo-500/30 uppercase tracking-wider flex items-center gap-1">
                <Star size={10} className="fill-white" /> Best Price
            </div>
        </div>
      )}

      {/* Header: Store Info */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-md shadow-slate-200/50 ${getStoreStyle(product.store)}`}>
                {getStoreInitial(product.store)}
            </div>
            <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Retailer</span>
                <span className="font-bold text-slate-800 text-sm tracking-tight">{product.store}</span>
            </div>
        </div>
        
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-100/80">
           <Tag size={12} className="text-slate-400" />
           <span className="text-[10px] font-bold text-slate-500 uppercase">{product.category}</span>
        </div>
      </div>

      {/* Body: Product Name */}
      <div className="mb-4 min-h-[3.5rem]">
        <h3 className="font-display font-bold text-lg text-slate-900 leading-snug line-clamp-2 group-hover:text-indigo-900 transition-colors" title={product.name}>
            {product.name}
        </h3>
        {product.description && (
          <p className="text-xs text-slate-500 mt-1 line-clamp-1 opacity-80">{product.description}</p>
        )}
      </div>

      {/* Footer: Price & Action */}
      <div className="mt-auto pt-5 border-t border-slate-100/60 flex items-end justify-between">
        <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Live Price</span>
                {product.rating > 0 && (
                    <div className="flex items-center text-[10px] font-bold bg-yellow-50 text-yellow-700 px-1.5 py-0.5 rounded border border-yellow-100">
                        <Star size={8} className="fill-yellow-500 text-yellow-500 mr-0.5" /> {product.rating}
                    </div>
                )}
            </div>
            <div className={`text-2xl font-display font-extrabold tracking-tight ${isBestPrice ? 'text-indigo-600' : 'text-slate-900'}`}>
              {product.currency}{product.price.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
        </div>
        
        <button 
            className={`h-11 px-6 rounded-2xl flex items-center gap-2 font-bold text-sm transition-all duration-300 shadow-sm
                ${isBestPrice 
                    ? 'bg-slate-900 hover:bg-indigo-600 text-white shadow-indigo-200' 
                    : 'bg-white border-2 border-slate-50 hover:border-indigo-100 text-slate-600 hover:text-indigo-600'}`}
            onClick={() => {
              if (product.url && (product.url.startsWith('http') || product.url.startsWith('https'))) {
                 window.open(product.url, '_blank');
              } else {
                 window.open(`https://www.google.com/search?q=${encodeURIComponent(`${product.name} ${product.store} buy online India`)}`, '_blank');
              }
            }}
        >
          <span>Buy</span>
          <ArrowUpRight size={16} className={`transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5`} />
        </button>
      </div>
    </div>
  );
});

export default ProductCard;