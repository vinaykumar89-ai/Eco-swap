import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  PlusCircle,
  Search,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function LostFoundPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [posts, setPosts] = useState([]);
  const [filterType, setFilterType] = useState('all'); // all | lost | found
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState('lost');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user?.email && !contactEmail) {
      setContactEmail(user.email);
    }
  }, [user, contactEmail]);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = filterType === 'all' ? '' : `?type=${filterType}`;
      const data = await apiFetch(`/api/lost-found${query}`);
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message || 'Could not load Lost & Found posts.');
    } finally {
      setLoading(false);
    }
  }, [filterType]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 2) {
      setFormError('Item title must be at least 2 characters.');
      return;
    }
    if (location.trim().length < 2) {
      setFormError('Please specify the campus location.');
      return;
    }
    if (description.trim().length < 5) {
      setFormError('Please enter a brief description (at least 5 characters).');
      return;
    }
    if (!EMAIL_REGEX.test(contactEmail.trim())) {
      setFormError('Please enter a valid contact email.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/lost-found', {
        method: 'POST',
        body: {
          title: title.trim(),
          type,
          location: location.trim(),
          description: description.trim(),
          contactEmail: contactEmail.trim(),
        },
      });
      setTitle('');
      setLocation('');
      setDescription('');
      addToast('Lost & Found post published!', 'success');
      await loadPosts();
    } catch (err) {
      setFormError(err.message || 'Failed to publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleResolve = async (postId) => {
    try {
      const data = await apiFetch(`/api/lost-found/${postId}/resolve`, {
        method: 'PATCH',
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
      addToast(data.message, 'success');
    } catch (err) {
      addToast(err.message || 'Could not update post status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/lost-found/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      addToast('Post deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message || 'Failed to delete post.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">
          Campus Lost &amp; Found
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Report missing belongings or help return found items to fellow students.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Post Form */}
        <section className="lg:col-span-4">
          <div className="eco-card p-6 sticky top-24">
            <div className="flex items-center gap-2 text-[#1b5e20]">
              <PlusCircle className="h-5 w-5 text-[#2e7d32]" />
              <h2 className="text-lg font-bold">Report an Item</h2>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Item Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Blue Hydro Flask"
                  className="eco-input"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Report Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('lost')}
                    className={`rounded-xl border py-2 text-sm font-semibold transition ${
                      type === 'lost'
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Lost Item
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('found')}
                    className={`rounded-xl border py-2 text-sm font-semibold transition ${
                      type === 'found'
                        ? 'border-[#2e7d32] bg-[#e8f5e9] text-[#1b5e20]'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Found Item
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Campus Location *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Central Library 2nd Floor"
                  className="eco-input"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Color, distinguishing marks, time seen..."
                  className="eco-input"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Contact Email *
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="eco-input"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="eco-btn-primary w-full"
              >
                {submitting ? 'Submitting...' : 'Post Lost & Found Notice'}
              </button>
            </form>
          </div>
        </section>

        {/* Filterable Posts List */}
        <section className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-white p-1 border border-emerald-100 shadow-xs">
              {[
                { value: 'all', label: 'All' },
                { value: 'lost', label: 'Lost' },
                { value: 'found', label: 'Found' },
              ].map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFilterType(tab.value)}
                  className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                    filterType === tab.value
                      ? 'bg-[#2e7d32] text-white shadow-xs'
                      : 'text-gray-600 hover:bg-[#e8f5e9] hover:text-[#1b5e20]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-gray-500">
              {posts.length} notice{posts.length === 1 ? '' : 's'}
            </span>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading Lost & Found board..." />
          ) : error ? (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
              {error}
            </div>
          ) : posts.length === 0 ? (
            <div className="eco-card mt-4 p-12 text-center">
              <Search className="mx-auto h-10 w-10 text-[#2e7d32]/60" />
              <h3 className="mt-3 text-lg font-bold text-gray-900">
                No notices found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                There are currently no {filterType === 'all' ? '' : filterType} reports on the campus board.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {posts.map((post) => {
                const canManage =
                  user?.id === post.userId || user?.role === 'admin';
                const isResolved = post.status === 'resolved';

                return (
                  <article
                    key={post.id}
                    className={`eco-card p-5 transition ${
                      isResolved ? 'opacity-80 bg-gray-50/70' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wide ${
                            post.type === 'lost'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-[#e8f5e9] text-[#1b5e20]'
                          }`}
                        >
                          {post.type}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isResolved
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {isResolved ? 'Resolved ✓' : 'Open'}
                        </span>
                      </div>

                      {canManage && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleResolve(post.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                              isResolved
                                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                : 'bg-[#e8f5e9] text-[#1b5e20] hover:bg-[#c8e6c9]'
                            }`}
                          >
                            {isResolved ? (
                              <>
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reopen
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Mark Resolved
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(post)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-gray-900">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                      {post.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-gray-100 pt-3 text-xs text-gray-600">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <MapPin className="h-3.5 w-3.5 text-[#2e7d32]" />
                        {post.location}
                      </span>
                      <a
                        href={`mailto:${post.contactEmail}`}
                        className="inline-flex items-center gap-1.5 font-medium text-[#2e7d32] hover:underline"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {post.contactEmail}
                      </a>
                      <span className="ml-auto text-gray-400">
                        Posted by {post.posterName}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Lost & Found Notice"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Notice"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
