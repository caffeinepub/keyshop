import { useState, useMemo } from 'react';
import { useSearchProducts, useGetAllProducts } from '../hooks/useQueries';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductCatalog() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');

  const { data: searchResults, isLoading: isSearching } = useSearchProducts(searchTerm);
  const { data: allProducts, isLoading: isLoadingAll } = useGetAllProducts();

  const products = searchTerm ? searchResults : allProducts;
  const isLoading = searchTerm ? isSearching : isLoadingAll;

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (category === 'all') return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  return (
    <div className="container py-8">
      {/* Hero Banner */}
      <div className="relative w-full h-[300px] md:h-[400px] rounded-2xl overflow-hidden mb-12 shadow-xl">
        <img
          src="/assets/generated/hero-banner.dim_1400x500.png"
          alt="Elegant keys and accessories"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-background/20 flex items-center">
          <div className="container">
            <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4 max-w-2xl">
              Elegant Keys & Accessories
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl">
              Discover our curated collection of premium keys and accessories, crafted with precision and care.
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-12">
        <SearchBar onSearchChange={setSearchTerm} onCategoryChange={setCategory} />
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredProducts && filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id.toString()} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-lg text-muted-foreground">No products found.</p>
        </div>
      )}
    </div>
  );
}
