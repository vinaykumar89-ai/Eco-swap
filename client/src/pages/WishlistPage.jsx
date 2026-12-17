import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, Eye, ShoppingBag } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ListingMedia } from '../components/CategoryArt';
import ListingModal from '../components/ListingModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [selectedListing, setSelectedListing] = useState(null);

  const { user, updateUserCredits } = useAuth();
  const { addToast } = useToast();

  const loadWishlist = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/wishlist');
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Could not load your wishlist.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const handleRemove = async (listingId) => {
    try {
      await apiFetch(`/api/wishlist/${listingId}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((item) => item.id !== listingId));
      setSelectedListing((prev) => (prev && prev.id === listingId ? null : prev));
      addToast('Removed from Wishlist.', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to remove item.', 'error');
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
      await loadWishlist();
    } catch (err) {
      addToast(err.message || 'Could not complete transaction.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Items you have saved to buy, swap, or claim later.
          </p>
        </div>
        <Link to="/marketplace" className="eco-btn-secondary">
          Browse Marketplace
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your saved items..." />
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="eco-card mt-6 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f5e9] text-[#2e7d32]">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-gray-900">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Tap the heart icon on any campus listing to save it here.
          </p>
          <Link to="/marketplace" className="eco-btn-primary mt-5">
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const isOwner = user?.id === item.sellerId;
            const isSold = item.status === 'sold';
            const isBusy = busyId === item.id;

            return (
              <article
                key={item.id}
                className="eco-card group flex flex-col overflow-hidden"
              >
                <div className="relative">
                  <ListingMedia
                    imageUrl={item.imageUrl}
                    category={item.category}
                    title={item.title}
                    className="h-44"
                  />
                  {isSold && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                      <span className="rounded-full bg-white px-4 py-1 text-sm font-bold text-gray-900">
                        Sold / Claimed
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-gray-900 line-clamp-1">
                      {item.title}
                    </h3>
                    <span className="shrink-0 rounded-lg bg-[#e8f5e9] px-2.5 py-0.5 text-xs font-bold text-[#1b5e20]">
                      {item.type === 'buy'
                        ? `${item.price} Credits`
                        : item.type === 'swap'
                          ? 'Swap'
                          : 'Free'}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm text-gray-600 line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                    <span>{item.category} • {item.condition}</span>
                    <span>by {isOwner ? 'You' : item.sellerName}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedListing(item)}
                      className="eco-btn-secondary px-3 py-2 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>

                    {!isSold && !isOwner && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleBuyOrClaim(item)}
                        className="eco-btn-primary flex-1 py-2 text-xs"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        {isBusy
                          ? 'Processing...'
                          : item.type === 'buy'
                            ? `Buy (${item.price})`
                            : 'Claim'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      aria-label={`Remove ${item.title} from wishlist`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ListingModal
        listing={selectedListing}
        currentUserId={user?.id}
        onClose={() => setSelectedListing(null)}
        onToggleWishlist={handleRemove}
        onBuyOrClaim={handleBuyOrClaim}
        busy={busyId === selectedListing?.id}
      />
    </div>
  );
}
