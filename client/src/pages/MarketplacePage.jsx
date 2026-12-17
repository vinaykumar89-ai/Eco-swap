import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES } from '../components/CategoryArt';
import ListingCard from '../components/ListingCard';
import ListingModal from '../components/ListingModal';
import CreateEditListingModal from '../components/CreateEditListingModal';
import LoadingSpinner from '../components/LoadingSpinner';

const VALID_CATEGORIES = ['All', ...CATEGORIES.map((c) => c.name)];

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');
  const startingCategory = VALID_CATEGORIES.includes(initialCategory)
    ? initialCategory
    : 'All';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(startingCategory);
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('newest');

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [selectedListing, setSelectedListing] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const { user, updateUserCredits } = useAuth();
  const { addToast } = useToast();

  // Sync URL ?category= changes if user navigates via Home category cards
  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && VALID_CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    } else if (!paramCat) {
      setCategory('All');
    }
  }, [searchParams]);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (type !== 'all') params.set('type', type);
      if (sort !== 'newest') params.set('sort', sort);

      const data = await apiFetch(`/api/listings?${params.toString()}`);
      setListings(data.listings || []);
    } catch (err) {
      setError(err.message || 'Could not load marketplace items.');
    } finally {
      setLoading(false);
    }
  }, [search, category, type, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    if (nextCategory === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: nextCategory }, { replace: true });
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setType('all');
    setSort('newest');
    handleCategoryChange('All');
  };

  const handleToggleWishlist = async (listingId) => {
    try {
      const data = await apiFetch(`/api/wishlist/${listingId}/toggle`, {
        method: 'POST',
      });
      setListings((prev) =>
        prev.map((item) =>
          item.id === listingId ? { ...item, isWishlisted: data.wishlisted } : item
        )
      );
      setSelectedListing((prev) =>
        prev && prev.id === listingId
          ? { ...prev, isWishlisted: data.wishlisted }
          : prev
      );
      addToast(data.message, 'success');
    } catch (err) {
      addToast(err.message || 'Could not update wishlist.', 'error');
    }
  };

  const handleBuyOrClaim = async (listing) => {
    setBusyId(listing.id);
    try {
      const data = await apiFetch(`/api/listings/${listing.id}/buy`, {
        method: 'POST',
      });
      updateUserCredits(data.credits);
      addToast(data.message, 'success');
      setSelectedListing(null);
      await fetchListings();
    } catch (err) {
      addToast(err.message || 'Could not complete purchase.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleListingCreated = (_created, message) => {
    addToast(message || 'Listing published!', 'success');
    fetchListings();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Campus Marketplace
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Discover books, electronics, lab gear, and bundles shared by verified students.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="eco-btn-primary"
        >
          <Plus className="h-4 w-4" />
          Create Listing
        </button>
      </div>

      {/* Filters Bar */}
      <div className="eco-card mt-6 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search textbooks, calculators, lab coats..."
              className="eco-input pl-10"
              aria-label="Search listings"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="eco-input"
              aria-label="Filter by category"
            >
              {VALID_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="eco-input"
              aria-label="Filter by listing type"
            >
              <option value="all">All Types</option>
              <option value="buy">Buy with Credits</option>
              <option value="swap">Swap</option>
              <option value="donate">Donate</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="eco-input"
              aria-label="Sort listings"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Credits: Low to High</option>
              <option value="price_desc">Credits: High to Low</option>
              <option value="title_asc">Title: A to Z</option>
            </select>
          </div>
        </div>

        {(search || category !== 'All' || type !== 'all' || sort !== 'newest') && (
          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#2e7d32]" />
              Showing {listings.length} matching item{listings.length === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#2e7d32] hover:text-[#1b5e20]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner label="Searching marketplace..." />
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
          {error}
        </div>
      ) : listings.length === 0 ? (
        <div className="eco-card mt-6 p-12 text-center">
          <p className="text-lg font-bold text-gray-900">No items match your filters</p>
          <p className="mt-1 text-sm text-gray-500">
            Try clearing your search or posting a new item for the campus community.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={handleResetFilters}
              className="eco-btn-secondary"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="eco-btn-primary"
            >
              <Plus className="h-4 w-4" />
              Create Listing
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              currentUserId={user?.id}
              onToggleWishlist={handleToggleWishlist}
              onBuyOrClaim={handleBuyOrClaim}
              onViewDetails={setSelectedListing}
              busyId={busyId}
            />
          ))}
        </div>
      )}

      <ListingModal
        listing={selectedListing}
        currentUserId={user?.id}
        onClose={() => setSelectedListing(null)}
        onToggleWishlist={handleToggleWishlist}
        onBuyOrClaim={handleBuyOrClaim}
        busy={busyId === selectedListing?.id}
      />

      <CreateEditListingModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={handleListingCreated}
      />
    </div>
  );
}
