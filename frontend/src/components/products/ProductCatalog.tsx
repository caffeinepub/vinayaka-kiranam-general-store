import React, { useState, useMemo } from 'react';
import { useGetProducts, useGetPriceFilterRange } from '../../hooks/useQueries';
import ProductCard from './ProductCard';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const CATEGORIES = ['All', 'Grains', 'Dairy', 'Vegetables', 'Fruits', 'Snacks', 'Beverages', 'Spices', 'Personal Care', 'Household'];

export default function ProductCatalog() {
  const { data: products = [], isLoading } = useGetProducts();
  const { data: priceRange } = useGetPriceFilterRange();

  const maxPrice = priceRange ? Number(priceRange[1]) : 1000;
  const minPrice = priceRange ? Number(priceRange[0]) : 0;

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const effectiveMax = priceMax ?? maxPrice;

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategory === 'All' || p.categories.includes(selectedCategory);
      const matchesPrice = Number(p.priceAmount) <= effectiveMax;
      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [products, search, selectedCategory, effectiveMax]);

  const grouped = useMemo(() => {
    if (selectedCategory !== 'All') return { [selectedCategory]: filtered };
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((p) => {
      const cat = p.categories[0] || 'Other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(p);
    });
    return groups;
  }, [filtered, selectedCategory]);

  return (
    <div className="space-y-4">
      {/* Search + Filter Toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="pl-9 bg-card"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
            showFilters ? 'bg-saffron-light border-saffron text-saffron' : 'bg-card border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-card rounded-xl border border-border p-4 space-y-4 animate-fade-in">
          <div>
            <p className="text-sm font-semibold mb-2">Price Range</p>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">₹{minPrice}</span>
              <Slider
                min={minPrice}
                max={maxPrice || 1000}
                step={10}
                value={[effectiveMax]}
                onValueChange={([val]) => setPriceMax(val)}
                className="flex-1"
              />
              <span className="text-xs font-medium text-saffron">₹{effectiveMax}</span>
            </div>
          </div>
        </div>
      )}

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              selectedCategory === cat
                ? 'bg-saffron text-white'
                : 'bg-card border border-border text-muted-foreground hover:border-saffron hover:text-saffron'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-square rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <span className="text-5xl">🔍</span>
          <p className="text-muted-foreground mt-3 font-medium">No products found</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-base font-bold text-foreground">{category}</h2>
                <Badge variant="secondary" className="text-xs">{items.length}</Badge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
