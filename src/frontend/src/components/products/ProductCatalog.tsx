import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import BackButton from '../common/BackButton';
import ProductCard from './ProductCard';
import { useProducts, useGetPriceFilterRange } from '../../hooks/useQueries';

export default function ProductCatalog() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  const { data: products, isLoading } = useProducts();
  const { data: priceRange } = useGetPriceFilterRange();

  const categories: string[] = products
    ? Array.from(new Set(products.flatMap((p) => p.categories)))
    : [];

  const filtered = (products || []).filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || p.categories.includes(selectedCategory);
    const matchesPrice = maxPrice === null || Number(p.priceAmount) <= maxPrice;
    return matchesSearch && matchesCategory && matchesPrice && p.available;
  });

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton />
        </div>

        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-deep-green font-poppins">Products</h1>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 text-sm text-deep-green/70 hover:text-deep-green border border-deep-green/20 rounded-lg px-3 py-1.5 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-deep-green/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 border border-deep-green/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-saffron/30 focus:border-saffron bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-deep-green/40 hover:text-deep-green"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10 mb-4">
            <h3 className="font-semibold text-deep-green font-poppins text-sm mb-3">Filter by Category</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  selectedCategory === null
                    ? 'bg-saffron text-white'
                    : 'bg-deep-green/10 text-deep-green hover:bg-deep-green/20'
                }`}
              >
                All
              </button>
              {categories.map((cat: string) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-saffron text-white'
                      : 'bg-deep-green/10 text-deep-green hover:bg-deep-green/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {priceRange && (
              <div>
                <h3 className="font-semibold text-deep-green font-poppins text-sm mb-2">
                  Max Price: {maxPrice !== null ? `₹${maxPrice}` : 'Any'}
                </h3>
                <input
                  type="range"
                  min={Number(priceRange[0])}
                  max={Number(priceRange[1])}
                  value={maxPrice ?? Number(priceRange[1])}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-saffron"
                />
                <div className="flex justify-between text-xs text-deep-green/60 mt-1">
                  <span>₹{Number(priceRange[0])}</span>
                  <span>₹{Number(priceRange[1])}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-card p-3 border border-deep-green/10 animate-pulse">
                <div className="aspect-square bg-deep-green/10 rounded-lg mb-3" />
                <div className="h-4 bg-deep-green/10 rounded w-3/4 mb-2" />
                <div className="h-3 bg-deep-green/10 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-deep-green/60">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
