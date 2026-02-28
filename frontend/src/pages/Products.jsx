import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { productsAPI } from '../api';
import ProductCard from '../components/ProductCard';

const SORT_OPTIONS = [
  { value: 'hybrid_score', label: '✨ AI Recommended' },
  { value: 'rating', label: '⭐ Top Rated' },
  { value: 'price_asc', label: '💰 Price: Low to High' },
  { value: 'price_desc', label: '💸 Price: High to Low' },
  { value: 'newest', label: '🆕 Newest First' },
];

const BRANDS = ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Dell', 'HP', 'Sony', 'boAt', 'Nivia', 'Instant Pot'];
const RATINGS = [4, 3, 2, 1];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [showFilters, setShowFilters] = useState(false);

  // Filters
  const [sorts, setSorts] = useState(searchParams.get('sort_by') || 'hybrid_score');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [minRating, setMinRating] = useState(searchParams.get('min_rating') || '');
  const [selectedBrands, setSelectedBrands] = useState([]);

  const fetchProducts = useCallback(async (pg = 1) => {
    setLoading(true);
    try {
      const params = {
        page: pg,
        page_size: 20,
        sort_by: sorts,
        ...(searchParams.get('q') && { q: searchParams.get('q') }),
        ...(searchParams.get('category') && { category: searchParams.get('category') }),
        ...(searchParams.get('is_featured') && { is_featured: true }),
        ...(searchParams.get('is_trending') && { is_trending: true }),
        ...(minPrice && { min_price: parseFloat(minPrice) }),
        ...(maxPrice && { max_price: parseFloat(maxPrice) }),
        ...(minRating && { min_rating: parseFloat(minRating) }),
        ...(selectedBrands.length > 0 && { brand: selectedBrands[0] }),
      };
      const res = await productsAPI.list(params);
      setProducts(res.data.products);
      setTotal(res.data.total);
      setTotalPages(res.data.total_pages);
      setPage(pg);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchParams, sorts, minPrice, maxPrice, minRating, selectedBrands]);

  useEffect(() => { fetchProducts(1); }, [searchParams, sorts, minRating]);

  const handleSearch = (e) => {
    e.preventDefault();
    const p = new URLSearchParams(searchParams);
    if (searchInput.trim()) p.set('q', searchInput.trim());
    else p.delete('q');
    setSearchParams(p);
  };

  const clearFilter = (key) => {
    const p = new URLSearchParams(searchParams);
    p.delete(key);
    setSearchParams(p);
  };

  const activeCategory = searchParams.get('category');
  const activeQ = searchParams.get('q');

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: 24 }}>
        {/* Header */}
        <div className="flex-between" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 28, marginBottom: 4 }}>
              {activeCategory ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Products` : 'All Products'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {loading ? 'Loading...' : `${total.toLocaleString()} products found`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* Search */}
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                style={{ width: 280 }}
                placeholder="Search products..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                id="products-search-input"
              />
              <button className="btn btn-primary btn-sm" type="submit"><Search size={15} /></button>
            </form>

            {/* Sort */}
            <select
              className="input"
              style={{ width: 200 }}
              value={sorts}
              onChange={e => setSorts(e.target.value)}
              id="products-sort"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <button className="btn btn-ghost btn-sm" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal size={15} />
              Filters
            </button>
          </div>
        </div>

        {/* Active filters */}
        {(activeQ || activeCategory) && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {activeQ && (
              <span className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Search: "{activeQ}"
                <X size={12} style={{ cursor: 'pointer' }} onClick={() => clearFilter('q')} />
              </span>
            )}
            {activeCategory && (
              <span className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Category: {activeCategory}
                <X size={12} style={{ cursor: 'pointer' }} onClick={() => clearFilter('category')} />
              </span>
            )}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: showFilters ? '260px 1fr' : '1fr', gap: 24 }}>
          {/* Filter Panel */}
          {showFilters && (
            <aside className="filter-sidebar" style={{ alignSelf: 'start' }}>
              <h3 style={{ marginBottom: 20, fontSize: 16 }}>Filters</h3>

              <div className="filter-section">
                <div className="filter-title">Price Range</div>
                <div className="price-range">
                  <input
                    className="input"
                    type="number"
                    placeholder="Min ₹"
                    value={minPrice}
                    onChange={e => setMinPrice(e.target.value)}
                    style={{ fontSize: 13 }}
                  />
                  <input
                    className="input"
                    type="number"
                    placeholder="Max ₹"
                    value={maxPrice}
                    onChange={e => setMaxPrice(e.target.value)}
                    style={{ fontSize: 13 }}
                  />
                </div>
                <button className="btn btn-primary btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }} onClick={() => fetchProducts(1)}>
                  Apply Price
                </button>
              </div>

              <div className="filter-section">
                <div className="filter-title">Min Rating</div>
                {RATINGS.map(r => (
                  <label key={r} className="filter-option">
                    <input
                      type="radio"
                      name="rating"
                      value={r}
                      checked={minRating == r}
                      onChange={() => setMinRating(minRating == r ? '' : r)}
                    />
                    {'★'.repeat(r)} & above
                  </label>
                ))}
              </div>

              <div className="filter-section">
                <div className="filter-title">Brand</div>
                {BRANDS.map(b => (
                  <label key={b} className="filter-option">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(b)}
                      onChange={() => {
                        setSelectedBrands(prev =>
                          prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]
                        );
                      }}
                    />
                    {b}
                  </label>
                ))}
              </div>

              <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => { setMinPrice(''); setMaxPrice(''); setMinRating(''); setSelectedBrands([]); }}>
                Clear All Filters
              </button>
            </aside>
          )}

          {/* Products Grid */}
          <div>
            {loading ? (
              <div className="grid-4">
                {[...Array(12)].map((_, i) => (
                  <div key={i} style={{ height: 380, borderRadius: 'var(--radius)' }} className="skeleton" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🔍</div>
                <h3>No products found</h3>
                <p>Try a different search query or adjust your filters</p>
              </div>
            ) : (
              <>
                <div className="grid-4">
                  {products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={page === 1}
                      onClick={() => fetchProducts(page - 1)}
                    >← Previous</button>
                    <span style={{ padding: '8px 16px', color: 'var(--text-muted)', fontSize: 14 }}>
                      Page {page} of {totalPages}
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={page === totalPages}
                      onClick={() => fetchProducts(page + 1)}
                    >Next →</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
