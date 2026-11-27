import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Flame,
  Handshake,
  MessageSquare,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ListingCard } from '../components/ListingCard';
import {
  getListingsApi,
  getMarketplaceHighlightsApi,
} from '../services/listing.service';
import type { Listing, MarketplaceHighlights } from '../types';
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  getErrorMessage,
} from '../utils/format';

export function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [highlights, setHighlights] = useState<MarketplaceHighlights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [condition, setCondition] = useState('ALL');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [status, setStatus] = useState('ALL');
  const [sort, setSort] = useState('newest');

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getListingsApi({
        search,
        category,
        condition,
        minPrice,
        maxPrice,
        status,
        sort,
      });
      setListings(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load marketplace listings.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, condition, minPrice, maxPrice, status, sort]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  useEffect(() => {
    let active = true;
    getMarketplaceHighlightsApi()
      .then((data) => {
        if (active) setHighlights(data);
      })
      .catch(() => {
        // Highlights are supplementary; main browse grid still loads
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('ALL');
    setCondition('ALL');
    setMinPrice('');
    setMaxPrice('');
    setStatus('ALL');
    setSort('newest');
  };

  const hasActiveFilters =
    search !== '' ||
    category !== 'ALL' ||
    condition !== 'ALL' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    status !== 'ALL' ||
    sort !== 'newest';

  return (
    <div className="space-y-12">
      {/* Storefront Hero */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400">
              Your campus marketplace for affordable student essentials
            </p>
            <h1
              className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Buy. Sell. Reuse. Save.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Pass it forward to another student. Find second-hand engineering textbooks,
              scientific calculators, lab coats, and electronics kits right within your
              campus community.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#marketplace-browse"
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                Browse Listings
              </a>
              <Link
                to="/sell"
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Sell an Item
              </Link>
            </div>
          </div>

          <div className="relative aspect-[16/9] lg:col-span-6 lg:aspect-auto">
            <img
              src="/src/assets/images/hero_campus_essentials_1795712005028.jpg"
              alt="Engineering textbooks, scientific calculator, and study lamp on a campus library desk"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Quick Category Buttons */}
      <section aria-label="Quick category filter" className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory('ALL')}
          className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            category === 'ALL'
              ? 'border-blue-700 bg-blue-700 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          All Categories
        </button>
        {CATEGORY_OPTIONS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setCategory(item.value)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              category === item.value
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </section>

      {/* Trending & Recently Added (only when browsing default feed) */}
      {!hasActiveFilters && highlights && (
        <>
          {highlights.trending.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-slate-900 dark:text-white">
                  <Flame className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  Trending on Campus
                </h2>
                <button
                  type="button"
                  onClick={() => setSort('popular')}
                  className="text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400"
                >
                  Sort all by popularity
                </button>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {highlights.trending.map((item) => (
                  <ListingCard key={`trending-${item.id}`} listing={item} />
                ))}
              </div>
            </section>
          )}

          {highlights.recent.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-slate-900 dark:text-white">
                  <Sparkles className="h-5 w-5 text-blue-700 dark:text-blue-400" />
                  Recently Added
                </h2>
                <a
                  href="#marketplace-browse"
                  className="text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400"
                >
                  View all listings
                </a>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {highlights.recent.map((item) => (
                  <ListingCard key={`recent-${item.id}`} listing={item} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Search, Filter & Sort Controls + Browse All Listings */}
      <section id="marketplace-browse" className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 gap-3 md:grid-cols-12"
          >
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (e.target.value === '') setSearch('');
                }}
                placeholder="Search title, description, or category..."
                aria-label="Search marketplace listings"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="ALL">All Categories</option>
                {CATEGORY_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                aria-label="Filter by condition"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="ALL">Any Condition</option>
                {CONDITION_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min ₹"
                aria-label="Minimum price"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono-num text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max ₹"
                aria-label="Maximum price"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono-num text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div className="flex gap-2 md:col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-blue-700 dark:hover:bg-blue-600"
              >
                Search
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['ALL', 'AVAILABLE', 'SOLD'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatus(tab)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      status === tab
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {tab === 'ALL' ? 'All Items' : tab === 'AVAILABLE' ? 'Available' : 'Sold'}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>
        </div>

        {error && <AlertBanner variant="error" message={error} />}

        {/* Results Header */}
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Browse All Listings
          </h2>
          {!loading && (
            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
              {listings.length} {listings.length === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="aspect-[4/3] animate-pulse bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              {hasActiveFilters
                ? 'No items match your search.'
                : 'No items available right now.'}
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? 'Try clearing or adjusting your search keywords, category, or price filters.'
                : 'Be the first student to post a textbook, calculator, or lab kit.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Clear All Filters
                </button>
              )}
              <Link
                to="/sell"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Post an Item
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="max-w-2xl">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            How CampusMarket Works
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Simple peer-to-peer exchanges built around campus life.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
            <Search className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              1. Find an item
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Search textbooks, calculators, and lab tools filtered by condition and price.
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
            <MessageSquare className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              2. Contact the student
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              View the seller&apos;s campus contact details and arrange a quick handover.
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
            <Handshake className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              3. Meet safely on campus
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Meet in a public campus spot like the library or cafeteria and inspect the item.
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
            <Tag className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              4. Reuse and save money
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Pass useful academic gear forward every semester and reduce campus waste.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
