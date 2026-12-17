import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Recycle, Sparkles } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, CategoryIcon } from '../components/CategoryArt';
import ListingCard from '../components/ListingCard';
import ListingModal from '../components/ListingModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const { user, updateUserCredits } = useAuth();
  const { addToast } = useToast();

  const [recentListings, setRecentListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadRecent = useCallback(async () => {
    try {
      setError('');
      const data = await apiFetch('/api/listings/recent');
      setRecentListings(data.listings || []);
    } catch (err) {
      setError(err.message || 'Failed to load recent listings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  const handleToggleWishlist = async (listingId) => {
    try {
      const data = await apiFetch(`/api/wishlist/${listingId}/toggle`, {
        method: 'POST',
      });
      setRecentListings((prev) =>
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
      await loadRecent();
    } catch (err) {
      addToast(err.message || 'Transaction failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#c8e6c9] via-[#e8f5e9] to-[#dcedc8] p-8 shadow-card sm:p-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-bold text-[#1b5e20] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#2e7d32]" />
              Campus Circular Economy
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1b5e20] sm:text-5xl">
              Give Items A Second Life
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-950/80 sm:text-lg">
              Buy, Sell, Swap and Donate items within your college campus using Eco Credits.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link to="/marketplace" className="eco-btn-primary px-6 py-3 text-base">
                Explore Items
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/lost-and-found"
                className="rounded-xl bg-white/85 px-5 py-3 text-sm font-semibold text-[#1b5e20] shadow-xs transition hover:bg-white"
              >
                Visit Lost &amp; Found
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex h-56 w-56 items-center justify-center rounded-full bg-white/70 shadow-inner sm:h-64 sm:w-64">
              <svg
                viewBox="0 0 200 200"
                className="h-44 w-44 text-[#2e7d32]"
                aria-hidden="true"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="86"
                  fill="#e8f5e9"
                  stroke="#a5d6a7"
                  strokeWidth="4"
                  strokeDasharray="10 8"
                />
                <circle cx="100" cy="100" r="64" fill="#c8e6c9" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-[#1b5e20]">
                <Recycle className="h-20 w-20 text-[#2e7d32]" strokeWidth={1.75} />
                <span className="mt-2 rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#1b5e20] shadow-xs">
                  Reuse • Swap • Save
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Browse Categories
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Jump straight to campus essentials by category.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
              className="eco-card group flex items-start gap-4 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2e7d32]/40 hover:shadow-lg"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${cat.bgClass} ${cat.iconColor} transition-transform group-hover:scale-105`}
              >
                <CategoryIcon category={cat.name} className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 group-hover:text-[#2e7d32]">
                  {cat.emoji} {cat.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Listings */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recent Listings</h2>
            <p className="mt-1 text-sm text-gray-600">
              Freshly posted items from fellow students across campus.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2e7d32] hover:text-[#1b5e20]"
          >
            View All Items
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading recent campus listings..." />
        ) : error ? (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
            {error}
          </div>
        ) : recentListings.length === 0 ? (
          <div className="eco-card mt-5 p-10 text-center">
            <p className="text-base font-semibold text-gray-800">
              No active listings yet.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Be the first student to list an item on EcoSwap!
            </p>
            <Link to="/marketplace" className="eco-btn-primary mt-4">
              Go to Marketplace
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentListings.map((listing) => (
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
      </section>

      <ListingModal
        listing={selectedListing}
        currentUserId={user?.id}
        onClose={() => setSelectedListing(null)}
        onToggleWishlist={handleToggleWishlist}
        onBuyOrClaim={handleBuyOrClaim}
        busy={busyId === selectedListing?.id}
      />
    </div>
  );
}
