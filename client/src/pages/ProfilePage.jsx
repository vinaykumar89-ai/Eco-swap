import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Coins,
  Edit3,
  Heart,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ListingMedia } from '../components/CategoryArt';
import CreateEditListingModal from '../components/CreateEditListingModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProfilePage() {
  const { setUser } = useAuth();
  const { addToast } = useToast();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingListing, setEditingListing] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/profile');
      setProfileData(data);
      if (data.user) {
        setUser(data.user);
      }
    } catch (err) {
      setError(err.message || 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSavedListing = (_listing, message) => {
    addToast(message || 'Listing saved!', 'success');
    loadProfile();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/listings/${deleteTarget.id}`, { method: 'DELETE' });
      addToast('Listing deleted successfully.', 'success');
      setDeleteTarget(null);
      await loadProfile();
    } catch (err) {
      addToast(err.message || 'Could not delete listing.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <LoadingSpinner label="Loading your EcoSwap profile..." />
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
          {error || 'Profile unavailable.'}
        </div>
      </div>
    );
  }

  const { user, stats, myListings, recentActivity } = profileData;
  const initials = (user.name || 'ES')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Header Card */}
      <section className="eco-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2e7d32] to-[#1b5e20] text-xl font-extrabold text-white shadow-md">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-gray-900">
                  {user.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-3 py-0.5 text-xs font-bold text-[#1b5e20] border border-[#c8e6c9]">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#2e7d32]" />
                  Verified Campus Member ✓
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-600">
                {user.email || user.username}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="eco-btn-primary self-start md:self-auto"
          >
            <Plus className="h-4 w-4" />
            Create New Listing
          </button>
        </div>

        {/* Three Soft-Mint Stat Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#c8e6c9] bg-[#e8f5e9] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1b5e20]">Credits</span>
              <Coins className="h-5 w-5 text-[#2e7d32]" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#1b5e20]">
              {stats.credits}
            </p>
            <p className="mt-1 text-xs text-emerald-900/70">
              Available Eco Credits balance
            </p>
          </div>

          <div className="rounded-2xl border border-[#c8e6c9] bg-[#e8f5e9] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1b5e20]">
                Items Sold
              </span>
              <ShoppingBag className="h-5 w-5 text-[#2e7d32]" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#1b5e20]">
              {stats.itemsSold}
            </p>
            <p className="mt-1 text-xs text-emerald-900/70">
              Completed campus exchanges
            </p>
          </div>

          <Link
            to="/wishlist"
            className="rounded-2xl border border-[#c8e6c9] bg-[#e8f5e9] p-5 transition hover:bg-[#dcedc8]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1b5e20]">
                Wishlist
              </span>
              <Heart className="h-5 w-5 text-[#2e7d32]" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#1b5e20]">
              {stats.wishlistCount}
            </p>
            <p className="mt-1 text-xs text-emerald-900/70">
              Saved items — click to view
            </p>
          </Link>
        </div>
      </section>

      {/* My Listings */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            My Listings 📦
          </h2>
          <span className="text-sm font-medium text-gray-500">
            {myListings.length} active
          </span>
        </div>

        {myListings.length === 0 ? (
          <div className="eco-card mt-4 p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-[#2e7d32]/60" />
            <h3 className="mt-3 text-base font-bold text-gray-900">
              No active listings
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Share textbooks, gadgets, or bundles to earn Eco Credits.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="eco-btn-primary mt-4"
            >
              <Plus className="h-4 w-4" />
              Post Your First Item
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {myListings.map((item) => (
              <article key={item.id} className="eco-card flex flex-col overflow-hidden">
                <ListingMedia
                  imageUrl={item.imageUrl}
                  category={item.category}
                  title={item.title}
                  className="h-40"
                />
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-gray-900 line-clamp-1">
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
                  <div className="mt-2 text-xs text-gray-500">
                    {item.category} • {item.condition}
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingListing(item)}
                      className="eco-btn-secondary flex-1 py-2 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* My Recent Activity */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900">My Recent Activity</h2>
        <p className="mt-1 text-sm text-gray-600">
          Your latest completed sales, purchases, swaps, and claims.
        </p>

        {recentActivity.length === 0 ? (
          <div className="eco-card mt-4 p-8 text-center text-sm text-gray-500">
            No transactions yet. Buy, claim, or sell an item in the marketplace to see your activity here.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {recentActivity.map((tx) => {
              const isPositive = tx.role === 'seller';
              const deltaText =
                tx.amount === 0
                  ? '0 Credits'
                  : isPositive
                    ? `+${tx.amount} Credits`
                    : `-${tx.amount} Credits`;

              return (
                <div
                  key={tx.id}
                  className="eco-card flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        isPositive
                          ? 'bg-[#e8f5e9] text-[#2e7d32]'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {isPositive ? (
                        <ArrowDownLeft className="h-5 w-5" />
                      ) : (
                        <ArrowUpRight className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                            isPositive
                              ? 'bg-[#e8f5e9] text-[#1b5e20]'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {tx.action}
                        </span>
                        <h3 className="font-bold text-gray-900">{tx.title}</h3>
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {tx.category} • {isPositive ? 'Buyer' : 'Seller'}:{' '}
                        {tx.counterpartyName} •{' '}
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-sm font-extrabold ${
                      tx.amount === 0
                        ? 'text-gray-600'
                        : isPositive
                          ? 'text-[#2e7d32]'
                          : 'text-rose-600'
                    }`}
                  >
                    {deltaText}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <CreateEditListingModal
        isOpen={createOpen || Boolean(editingListing)}
        initialListing={editingListing}
        onClose={() => {
          setCreateOpen(false);
          setEditingListing(null);
        }}
        onSaved={handleSavedListing}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Listing"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will permanently remove it from the marketplace.`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
