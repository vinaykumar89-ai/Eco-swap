import { Heart, Mail, Tag, UserCheck, X } from 'lucide-react';
import { ListingMedia } from './CategoryArt';

export default function ListingModal({
  listing,
  currentUserId,
  onClose,
  onToggleWishlist,
  onBuyOrClaim,
  busy,
}) {
  if (!listing) return null;

  const isOwner = currentUserId === listing.sellerId;
  const isSold = listing.status === 'sold';

  const actionLabel =
    listing.type === 'buy'
      ? `Buy Now for ${listing.price} Eco Credits`
      : listing.type === 'swap'
        ? 'Confirm Campus Swap'
        : 'Claim Donated Item (0 Credits)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow hover:bg-white"
          aria-label="Close item details"
        >
          <X className="h-5 w-5" />
        </button>

        <ListingMedia
          imageUrl={listing.imageUrl}
          category={listing.category}
          title={listing.title}
          className="h-56"
        />

        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[#1b5e20]">
                  {listing.category}
                </span>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">
                  Condition: {listing.condition}
                </span>
                <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-800 capitalize">
                  {listing.type === 'buy' ? 'Buy with Credits' : listing.type}
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">
                {listing.title}
              </h2>
            </div>

            <div className="rounded-xl bg-[#e8f5e9] px-3.5 py-2 text-right">
              <div className="text-xs font-medium text-[#1b5e20]">Eco Value</div>
              <div className="text-lg font-extrabold text-[#2e7d32]">
                {listing.type === 'buy'
                  ? `${listing.price} Credits`
                  : listing.type === 'swap'
                    ? 'Swap'
                    : 'Free'}
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-gray-700 whitespace-pre-line">
            {listing.description}
          </p>

          <div className="mt-5 rounded-xl border border-emerald-100 bg-[#f8fcf8] p-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <UserCheck className="h-4 w-4 text-[#2e7d32]" />
              <span>
                Listed by{' '}
                <strong className="text-gray-900">
                  {isOwner ? 'You' : listing.sellerName}
                </strong>
              </span>
            </div>
            {listing.sellerEmail && (
              <div className="flex items-center gap-1.5 text-xs text-gray-600">
                <Mail className="h-3.5 w-3.5 text-[#2e7d32]" />
                {listing.sellerEmail}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(listing.id)}
                className={`eco-btn-secondary ${
                  listing.isWishlisted ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100' : ''
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${listing.isWishlisted ? 'fill-current' : ''}`}
                />
                {listing.isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
              </button>
            )}

            {onBuyOrClaim && !isSold && (
              <button
                type="button"
                disabled={isOwner || busy}
                onClick={() => onBuyOrClaim(listing)}
                className="eco-btn-primary flex-1"
              >
                <Tag className="h-4 w-4" />
                {isOwner
                  ? 'You Own This Listing'
                  : busy
                    ? 'Completing Transaction...'
                    : actionLabel}
              </button>
            )}

            {isSold && (
              <div className="flex-1 rounded-xl bg-gray-100 py-2.5 text-center text-sm font-semibold text-gray-600">
                This item has already been sold or claimed.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
