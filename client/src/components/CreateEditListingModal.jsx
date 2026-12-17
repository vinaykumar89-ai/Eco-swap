import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { apiFetch } from '../api/client';
import { CATEGORIES } from './CategoryArt';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const TYPES = [
  { value: 'buy', label: 'Buy with Credits' },
  { value: 'swap', label: 'Swap' },
  { value: 'donate', label: 'Donate (Free)' },
];

export default function CreateEditListingModal({
  isOpen,
  initialListing = null,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(initialListing);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Books');
  const [type, setType] = useState('buy');
  const [price, setPrice] = useState('50');
  const [condition, setCondition] = useState('Like New');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialListing) {
      setTitle(initialListing.title || '');
      setDescription(initialListing.description || '');
      setCategory(initialListing.category || 'Books');
      setType(initialListing.type || 'buy');
      setPrice(String(initialListing.price ?? 50));
      setCondition(initialListing.condition || 'Like New');
      setImageUrl(initialListing.imageUrl || '');
    } else {
      setTitle('');
      setDescription('');
      setCategory('Books');
      setType('buy');
      setPrice('50');
      setCondition('Like New');
      setImageUrl('');
    }
    setError('');
  }, [isOpen, initialListing]);

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const data = await apiFetch('/api/listings/upload-image', {
        method: 'POST',
        body: formData,
      });
      setImageUrl(data.imageUrl);
    } catch (err) {
      setError(err.message || 'Could not upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 2) {
      setError('Title must be at least 2 characters.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please enter a short description (at least 5 characters).');
      return;
    }

    const numericPrice = type === 'buy' ? Number(price) : 0;
    if (
      type === 'buy' &&
      (!Number.isInteger(numericPrice) || numericPrice < 1 || numericPrice > 100000)
    ) {
      setError('Credit price must be a whole number of at least 1.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        type,
        price: numericPrice,
        condition,
        imageUrl: imageUrl.trim(),
      };

      const data = isEditing
        ? await apiFetch(`/api/listings/${initialListing.id}`, {
            method: 'PUT',
            body: payload,
          })
        : await apiFetch('/api/listings', {
            method: 'POST',
            body: payload,
          });

      onSaved(data.listing, data.message);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? 'Edit Campus Listing' : 'Create New Listing'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {error}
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
              placeholder="e.g. Engineering Mathematics"
              className="eco-input"
              required
              maxLength={100}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="eco-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Condition *
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="eco-input"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Listing Type *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="eco-input"
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Eco Credits {type === 'buy' ? '*' : '(Auto 0)'}
              </label>
              <input
                type="number"
                min={type === 'buy' ? 1 : 0}
                step={1}
                disabled={type !== 'buy'}
                value={type === 'buy' ? price : 0}
                onChange={(e) => setPrice(e.target.value)}
                className="eco-input disabled:bg-gray-100 disabled:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              Description *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the edition, usage, or pickup spot on campus..."
              className="eco-input"
              required
              maxLength={1000}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              Image URL or Upload (Optional)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or upload an image file"
                className="eco-input flex-1"
              />
              <label className="eco-btn-secondary cursor-pointer shrink-0">
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="eco-btn-primary"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
