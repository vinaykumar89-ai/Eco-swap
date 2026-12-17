import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Package,
  ShieldCheck,
  Trash2,
  Users,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboardPage() {
  const { addToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('listings'); // listings | lostFound | students

  const [confirmState, setConfirmState] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/admin/overview');
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleToggleResolveLostFound = async (postId) => {
    try {
      const res = await apiFetch(`/api/lost-found/${postId}/resolve`, {
        method: 'PATCH',
      });
      addToast(res.message, 'success');
      await loadOverview();
    } catch (err) {
      addToast(err.message || 'Failed to update notice.', 'error');
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmState) return;
    setActionBusy(true);
    try {
      if (confirmState.kind === 'listing') {
        await apiFetch(`/api/listings/${confirmState.item.id}`, {
          method: 'DELETE',
        });
        addToast('Listing deleted by admin.', 'success');
      } else if (confirmState.kind === 'lostFound') {
        await apiFetch(`/api/lost-found/${confirmState.item.id}`, {
          method: 'DELETE',
        });
        addToast('Lost & Found post deleted by admin.', 'success');
      }
      setConfirmState(null);
      await loadOverview();
    } catch (err) {
      addToast(err.message || 'Delete operation failed.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <LoadingSpinner label="Loading EcoSwap Administration..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
          {error || 'Unable to load dashboard.'}
        </div>
      </div>
    );
  }

  const { stats, students, listings, lostFound } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f5e9] text-[#2e7d32]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-gray-600">
              Moderate listings, resolve campus Lost &amp; Found reports, and monitor student Eco Credits.
            </p>
          </div>
        </div>
      </div>

      {/* Stat Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#c8e6c9] bg-[#e8f5e9] p-5">
          <div className="flex items-center justify-between text-sm font-semibold text-[#1b5e20]">
            <span>Registered Students</span>
            <Users className="h-5 w-5 text-[#2e7d32]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#1b5e20]">
            {stats.totalStudents}
          </p>
        </div>

        <div className="rounded-2xl border border-[#c8e6c9] bg-[#e8f5e9] p-5">
          <div className="flex items-center justify-between text-sm font-semibold text-[#1b5e20]">
            <span>Credits in Circulation</span>
            <Coins className="h-5 w-5 text-[#2e7d32]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#1b5e20]">
            {stats.totalCredits}
          </p>
        </div>

        <div className="rounded-2xl border border-[#c8e6c9] bg-[#e8f5e9] p-5">
          <div className="flex items-center justify-between text-sm font-semibold text-[#1b5e20]">
            <span>Active Listings</span>
            <Package className="h-5 w-5 text-[#2e7d32]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#1b5e20]">
            {stats.activeListings}
          </p>
          <p className="mt-1 text-xs text-emerald-900/70">
            {stats.soldListings} sold / completed
          </p>
        </div>

        <div className="rounded-2xl border border-[#c8e6c9] bg-[#e8f5e9] p-5">
          <div className="flex items-center justify-between text-sm font-semibold text-[#1b5e20]">
            <span>Open Lost &amp; Found</span>
            <AlertCircle className="h-5 w-5 text-[#2e7d32]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#1b5e20]">
            {stats.openLostFound}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        {[
          { id: 'listings', label: `All Listings (${listings.length})` },
          { id: 'lostFound', label: `Lost & Found (${lostFound.length})` },
          { id: 'students', label: `Student Accounts (${students.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'bg-[#2e7d32] text-white shadow-sm'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-[#e8f5e9]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content: Listings */}
      {activeTab === 'listings' && (
        <div className="eco-card overflow-hidden">
          {listings.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-500">
              No marketplace listings found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-[#f5faf5] text-left text-xs font-bold uppercase tracking-wider text-gray-600">
                  <tr>
                    <th className="px-5 py-3.5">Title</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Type / Price</th>
                    <th className="px-5 py-3.5">Seller</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {listings.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3.5 font-semibold text-gray-900">
                        {item.title}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {item.category}
                      </td>
                      <td className="px-5 py-3.5 text-gray-700">
                        {item.type === 'buy'
                          ? `${item.price} Credits`
                          : item.type.toUpperCase()}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        <div>{item.sellerName}</div>
                        <div className="text-xs text-gray-400">
                          {item.sellerEmail}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.status === 'active'
                              ? 'bg-[#e8f5e9] text-[#1b5e20]'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({ kind: 'listing', item })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Lost & Found */}
      {activeTab === 'lostFound' && (
        <div className="eco-card overflow-hidden">
          {lostFound.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-500">
              No Lost &amp; Found reports yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-[#f5faf5] text-left text-xs font-bold uppercase tracking-wider text-gray-600">
                  <tr>
                    <th className="px-5 py-3.5">Item</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Posted By</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {lostFound.map((post) => {
                    const isResolved = post.status === 'resolved';
                    return (
                      <tr key={post.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5 font-semibold text-gray-900">
                          {post.title}
                        </td>
                        <td className="px-5 py-3.5 uppercase text-xs font-bold">
                          <span
                            className={`rounded-full px-2.5 py-0.5 ${
                              post.type === 'lost'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-[#e8f5e9] text-[#1b5e20]'
                            }`}
                          >
                            {post.type}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-gray-600">
                          {post.location}
                        </td>
                        <td className="px-5 py-3.5 text-gray-600">
                          {post.posterName}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isResolved
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {isResolved ? 'Resolved' : 'Open'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => handleToggleResolveLostFound(post.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#e8f5e9] px-2.5 py-1.5 text-xs font-semibold text-[#1b5e20] hover:bg-[#c8e6c9]"
                          >
                            {isResolved ? (
                              <>
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reopen
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Resolve
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({ kind: 'lostFound', item: post })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Students */}
      {activeTab === 'students' && (
        <div className="eco-card overflow-hidden">
          {students.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-500">
              No student accounts registered yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-[#f5faf5] text-left text-xs font-bold uppercase tracking-wider text-gray-600">
                  <tr>
                    <th className="px-5 py-3.5">Student Name</th>
                    <th className="px-5 py-3.5">College Email</th>
                    <th className="px-5 py-3.5">Active Listings</th>
                    <th className="px-5 py-3.5">Sold / Bought</th>
                    <th className="px-5 py-3.5 text-right">Eco Credits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {students.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3.5 font-semibold text-gray-900">
                        {student.name}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {student.email}
                      </td>
                      <td className="px-5 py-3.5 text-gray-700">
                        {student.activeListings}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {student.itemsSold} sold • {student.itemsPurchased} bought
                      </td>
                      <td className="px-5 py-3.5 text-right font-extrabold text-[#2e7d32]">
                        {student.credits} Credits
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={
          confirmState?.kind === 'listing'
            ? 'Delete Marketplace Listing'
            : 'Delete Lost & Found Notice'
        }
        message={`Are you sure you want to permanently remove "${confirmState?.item?.title}"?`}
        confirmLabel="Delete"
        loading={actionBusy}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
