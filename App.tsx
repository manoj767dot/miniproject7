import React, { useState, useCallback, useMemo } from 'react';
import { Search, Loader2, AlertCircle, ShoppingBag, Filter, TrendingUp, Tag, ChevronRight, Zap, Clock } from 'lucide-react';
import { Product, SearchResult, SearchState, SortOption } from './types';
import { searchProducts } from './services/geminiService';
import ProductCard from './components/ProductCard';
import ComparisonChart from './components/ComparisonChart';
import Summary from './components/Summary';

// Skeleton Component for loading state
const ResultsSkeleton = () => (
  <div className="animate-pulse space-y-10">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[400px]">
        <div className="lg:col-span-8 bg-white/40 rounded-3xl h-full"></div>
        <div className="lg:col-span-4 bg-white/40 rounded-3xl h-full"></div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
            <div className="h-64 bg-white/40 rounded-3xl"></div>
            <div className="h-48 bg-white/40 rounded-3xl"></div>
        </div>
        <div className="lg:col-span-8">
            <div className="h-8 w-48 bg-white/40 rounded-full mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-64 bg-white/40 rounded-3xl"></div>
                ))}
            </div>
        </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<SearchState>('idle');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>(SortOption.PRICE_ASC);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setStatus('loading');
    setResult(null);
    setErrorMsg('');
    setSelectedCategory('All');
    setLastUpdated(null);

    try {
      const data = await searchProducts(query);
      if (data.products.length === 0 && !data.summary) {
         setErrorMsg("No live listings found for this specific model. Try checking the exact name.");
         setStatus('error');
      } else {
         setResult(data);
         setLastUpdated(new Date());
         setStatus('success');
      }
    } catch (error) {
      setErrorMsg("Unable to access real-time market data. Please try again.");
      setStatus('error');
    }
  }, [query]);

  // Extract unique categories - Memoized for performance
  const availableCategories = useMemo(() => {
    if (!result?.products) return ['All'];
    const cats = new Set(result.products.map(p => p.category));
    return ['All', ...Array.from(cats)].sort();
  }, [result]);

  // Filter & Sort Logic - Memoized for performance
  const displayedProducts = useMemo(() => {
    if (!result) return [];
    
    // 1. Filter by Category
    let products = [...result.products];
    if (selectedCategory !== 'All') {
      products = products.filter(p => p.category === selectedCategory);
    }

    // 2. Sort
    switch (sortOption) {
      case SortOption.PRICE_ASC:
        return products.sort((a, b) => a.price - b.price);
      case SortOption.PRICE_DESC:
        return products.sort((a, b) => b.price - a.price);
      case SortOption.RATING_DESC:
        return products.sort((a, b) => b.rating - a.rating);
      default:
        return products;
    }
  }, [result, sortOption, selectedCategory]);

  const bestPrice = displayedProducts.length > 0 ? Math.min(...displayedProducts.map(p => p.price)) : 0;
  const maxPrice = displayedProducts.length > 0 ? Math.max(...displayedProducts.map(p => p.price)) : 0;
  const bestDealProduct = displayedProducts.find(p => p.price === bestPrice);

  return (
    <div className="min-h-screen flex flex-col relative selection:bg-pink-200 selection:text-pink-900">
      
      {/* Decorative Background Blobs */}
      <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] rounded-full bg-purple-200/40 blur-[120px] animate-float"></div>
          <div className="absolute top-[40%] right-[-10%] w-[60%] h-[60%] rounded-full bg-pink-200/30 blur-[120px] animate-float [animation-delay:4s]"></div>
          <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-indigo-200/30 blur-[100px] animate-float [animation-delay:2s]"></div>
      </div>

      {/* Header */}
      <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${status !== 'idle' ? 'glass border-b border-white/40 shadow-sm' : 'bg-transparent border-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between h-20">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { window.location.reload() }}>
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-300">
                <ShoppingBag size={20} strokeWidth={2.5} />
            </div>
            <span className={`text-xl font-display font-bold tracking-tight transition-colors ${status === 'idle' ? 'text-slate-900' : 'text-slate-800'}`}>Prism</span>
          </div>
          
          {/* Compact Search in Header (visible when not idle) */}
          <div className={`transition-all duration-500 transform ${status !== 'idle' ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-4 pointer-events-none absolute'}`}>
             <button onClick={() => { setStatus('idle'); setQuery(''); }} className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors flex items-center gap-2 bg-white/50 px-4 py-2 rounded-full border border-white/60">
                New Search
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Hero / Search Section */}
          <div className={`transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${status === 'idle' ? 'min-h-[60vh] flex flex-col justify-center items-center text-center translate-y-0 opacity-100' : 'hidden'}`}>
             <div className="max-w-3xl mx-auto mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 border border-white/60 shadow-sm text-indigo-600 text-xs font-bold uppercase tracking-wider mb-8 animate-fade-in-up backdrop-blur-sm">
                  <Zap size={14} className="fill-current" />
                  <span>Real-Time Market Search</span>
                </div>
                <h1 className="text-5xl sm:text-7xl font-display font-extrabold text-slate-900 tracking-tight mb-8 leading-[1.1] animate-fade-in-up [animation-delay:100ms]">
                  Price checks, <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">perfected.</span>
                </h1>
                <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed animate-fade-in-up [animation-delay:200ms]">
                  Instantly find the best deal across Amazon, Flipkart, Croma, and more.
                </p>
             </div>

             <form onSubmit={handleSearch} className="relative group w-full max-w-2xl mx-auto transition-all duration-500 z-20 hover:-translate-y-1">
                {/* Glow Effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 rounded-full opacity-30 blur-xl group-hover:opacity-50 transition-opacity duration-500"></div>
                
                <div className="relative flex items-center bg-white/90 backdrop-blur-xl rounded-full shadow-2xl shadow-indigo-900/5 p-2 pr-2 border border-white/60">
                  <div className="pl-5 text-slate-400">
                    <Search size={24} />
                  </div>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Enter product name (e.g., iPhone 15, Sony XM5)..."
                    className="w-full h-14 pl-4 pr-4 bg-transparent border-none focus:ring-0 text-lg placeholder:text-slate-400 text-slate-800 font-medium"
                  />
                  <button
                    type="submit"
                    disabled={!query.trim()}
                    className="h-14 px-8 bg-slate-900 hover:bg-indigo-600 text-white font-bold rounded-full transition-all duration-300 shadow-lg shadow-slate-900/10 hover:shadow-indigo-500/30 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
                  >
                    Check Price
                  </button>
                </div>
             </form>
          </div>

          {/* Loading State */}
          {status === 'loading' && (
             <div className="animate-fade-in-up">
                <div className="flex items-center gap-3 mb-8">
                    <Loader2 className="animate-spin text-indigo-600" size={24} />
                    <h2 className="text-2xl font-display font-bold text-slate-900">Scanning live market for "{query}"...</h2>
                </div>
                <ResultsSkeleton />
             </div>
          )}

          {/* Error State */}
          {status === 'error' && (
            <div className="max-w-2xl mx-auto mt-20 p-8 bg-red-50/80 backdrop-blur-md border border-red-100 rounded-3xl flex flex-col items-center text-center gap-4 text-red-700 animate-fade-in-up shadow-lg">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-500 mb-2">
                 <AlertCircle size={32} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-900 mb-2">Search Failed</h3>
                <p className="text-red-700/80 mb-6">{errorMsg}</p>
                <button onClick={() => setStatus('idle')} className="px-6 py-2 bg-white border border-red-200 text-red-700 font-bold rounded-full hover:bg-red-50 transition-colors">
                    Try Again
                </button>
              </div>
            </div>
          )}

          {/* Results Section */}
          {status === 'success' && result && (
            <div className="animate-fade-in-up space-y-10">
              
              {/* Timestamp & Meta */}
              <div className="flex items-center justify-between border-b border-indigo-100 pb-4">
                 <div className="flex items-center gap-2 text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wide">Live Market Data</span>
                 </div>
                 {lastUpdated && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                        <Clock size={12} />
                        <span>Fetched: {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                 )}
              </div>

              {/* Market Overview Hero */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Chart Section */}
                <div className="lg:col-span-8">
                   <ComparisonChart products={displayedProducts.length > 0 ? displayedProducts : result.products} />
                </div>

                {/* Best Deal Widget */}
                <div className="lg:col-span-4 h-full">
                  <div className="bg-slate-900 rounded-3xl p-8 text-white h-full shadow-2xl shadow-indigo-500/20 flex flex-col relative overflow-hidden group border border-slate-700/50">
                    {/* Abstract shapes */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-indigo-500/30 transition-colors duration-700"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-pink-500/20 rounded-full blur-3xl -ml-24 -mb-24 group-hover:bg-pink-500/30 transition-colors"></div>
                    
                    <div className="relative z-10 flex items-center gap-2 mb-6">
                        <span className="flex h-2.5 w-2.5 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500 border border-slate-900"></span>
                        </span>
                        <h3 className="text-slate-400 font-bold uppercase text-xs tracking-widest">Best Real-Time Deal</h3>
                    </div>

                    <div className="relative z-10 mt-auto">
                        <div className="flex items-baseline gap-1 mb-2">
                            <span className="text-2xl font-medium text-slate-400">{displayedProducts.length > 0 ? displayedProducts[0].currency : ''}</span>
                            <span className="text-6xl font-display font-extrabold tracking-tight bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
                                {displayedProducts.length > 0 ? bestPrice.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : 'N/A'}
                            </span>
                        </div>
                        
                        {displayedProducts.length > 0 && bestDealProduct && (
                            <>
                                <div className="text-lg text-slate-300 font-medium mb-8 flex items-center gap-2">
                                    at <span className="text-white font-bold bg-white/10 px-2 py-0.5 rounded-lg border border-white/5">{bestDealProduct.store}</span>
                                </div>
                                <div className="pt-6 border-t border-white/10">
                                    {maxPrice > bestPrice ? (
                                        <div className="flex items-center gap-4">
                                            <div className="bg-green-500/20 text-green-400 p-2.5 rounded-xl border border-green-500/20">
                                                <TrendingUp size={20} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Potential Savings</p>
                                                <p className="text-white font-bold text-xl">
                                                    {bestDealProduct.currency}{(maxPrice - bestPrice).toLocaleString('en-IN')}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                                            <Tag size={16} />
                                            Best price found across all stores.
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Sidebar Filters & Summary */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Summary Card */}
                  <Summary text={result.summary} sources={result.groundingChunks} />

                  {/* Filters */}
                  <div className="glass-panel p-6 rounded-3xl sticky top-28 transition-all">
                    <div className="flex items-center gap-2 mb-6 text-slate-900 font-display font-bold text-lg">
                      <Filter size={20} className="text-indigo-600" />
                      <span>Filter & Sort</span>
                    </div>
                    
                    <div className="space-y-6">
                      {/* Sort Filter */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Sort Order</label>
                        <div className="relative">
                          <select 
                            className="w-full p-4 bg-white/60 border border-white/60 rounded-xl text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 appearance-none cursor-pointer font-semibold transition-all hover:bg-white/80"
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value as SortOption)}
                          >
                            {Object.values(SortOption).map(option => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                          <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 rotate-90 pointer-events-none" size={16} />
                        </div>
                      </div>

                      {/* Category Filter */}
                      {availableCategories.length > 1 && (
                        <div className="space-y-3 pt-6 border-t border-slate-100/50">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Categories</label>
                          <div className="flex flex-wrap gap-2">
                            {availableCategories.map(category => (
                              <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border ${
                                  selectedCategory === category 
                                    ? 'bg-slate-900 border-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105' 
                                    : 'bg-white/50 border-white/60 text-slate-600 hover:border-indigo-200 hover:bg-white hover:text-indigo-600'
                                }`}
                              >
                                {category}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Product Grid */}
                <div className="lg:col-span-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-display font-bold text-slate-900">
                        {selectedCategory === 'All' ? 'All Results' : `${selectedCategory}`}
                    </h2>
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full">
                        {displayedProducts.length} Listings
                    </span>
                  </div>
                  
                  {displayedProducts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {displayedProducts.map((product) => (
                        <ProductCard 
                          key={product.id} 
                          product={product} 
                          isBestPrice={product.price === bestPrice} 
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-24 glass-panel rounded-3xl border-dashed border-slate-300">
                      <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-300">
                          <ShoppingBag size={24} />
                      </div>
                      <p className="text-slate-500 font-medium mb-2">No items found in this category.</p>
                      <button onClick={() => setSelectedCategory('All')} className="text-indigo-600 text-sm font-bold hover:underline">View all results</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/30 border-t border-white/40 py-10 mt-12 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex justify-center items-center gap-2 mb-4 opacity-60 hover:opacity-100 transition-opacity duration-300">
             <div className="p-1.5 bg-white/50 rounded-lg text-indigo-500 shadow-sm">
                <ShoppingBag size={18} />
             </div>
             <span className="font-display font-bold text-lg text-slate-800">Prism</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">
            &copy; {new Date().getFullYear()} Prism Inc.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
