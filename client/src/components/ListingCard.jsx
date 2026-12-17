import { Heart, ShoppingBag, Repeat, Gift, Eye } from 'lucide-react';
import { ListingMedia } from './CategoryArt';

const TYPE_STYLES = {
  buy: {
    label: 'Buy with Credits',
    badgeClass: 'bg-[#e8f5e9] text-[#1b5e20] border-emerald-200',
    icon: ShoppingBag,
  },
  swap: {
    label: 'Swap',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    icon: Repeat,
  },
  donate: {
    label: 'Donate',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Gift,
  },
};

export default function ListingCard({
  listing,
  currentUserId,
  onToggleWishlist,
  onBuyOrClaim,
  onViewDetails,
  busyId,
}) {
  const typeMeta = TYPE_STYLES[listing.type] || TYPE_STYLES.buy;
  const TypeIcon = typeMeta.icon;
  const isOwner = currentUserId === listing.sellerId;
  const isSold = listing.status === 'sold';
  const isBusy = busyId === listing.id;

  const actionLabel =
    listing.type === 'buy'
      ? `Buy (${listing.price} Credits)`
      : listing.type === 'swap'
        ? 'Claim Swap'
        : 'Claim Free';

  return (
    <article className="eco-card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <button
          type="button"
          onClick={() => onViewDetails?.(listing)}
          className="block w-full text-left focus:outline-none"
        >
          <ListingMedia
            imageUrl={listing.imageUrl}
            category={listing.category}
            title={listing.title}
            className="h-44"
          />
        </button>

        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(listing.id)}
            aria-label={
              listing.isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
            }
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-colors ${
              listing.isWishlisted
                ? 'bg-rose-500 text-white hover:bg-rose-600'
                : 'bg-white/95 text-gray-600 hover:text-rose-500'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${listing.isWishlisted ? 'fill-current' : ''}`}
            />
          </button>
        )}

        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-xs ${typeMeta.badgeClass}`}
        >
          <TypeIcon className="h-3 w-3" />
          {typeMeta.label}
        </span>

        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="rounded-full bg-white px-4 py-1 text-sm font-bold text-gray-900 shadow">
              Sold / Claimed
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={() => onViewDetails?.(listing)}
            className="cursor-pointer text-base font-bold text-gray-900 line-clamp-1 hover:text-[#2e7d32]"
          >
            {listing.title}
          </h3>
          <span className="shrink-0 rounded-lg bg-[#e8f5e9] px-2.5 py-0.5 text-xs font-bold text-[#1b5e20]">
            {listing.type === 'buy'
              ? `${listing.price} Credits`
              : listing.type === 'swap'
                ? 'Swap'
                : 'Free'}
          </span>
        </div>

        <p className="mt-1.5 text-sm text-gray-600 line-clamp-2 flex-1">
          {listing.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span className="rounded-md bg-gray-100 px-2 py-0.5 font-medium text-gray-700">
            {listing.category}
          </span>
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
            {listing.condition}
          </span>
          <span className="ml-auto truncate max-w-[130px]">
            by {isOwner ? 'You' : listing.sellerName}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={() => onViewDetails?.(listing)}
            className="eco-btn-secondary px-3 py-2 text-xs"
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </button>

          {onBuyOrClaim && !isSold && (
            <button
              type="button"
              disabled={isOwner || isBusy}
              onClick={() => onBuyOrClaim(listing)}
              className="eco-btn-primary flex-1 py-2 text-xs"
              title={
                isOwner
                  ? 'You cannot buy or claim your own listing'
                  : actionLabel
              }
            >
              {isOwner
                ? 'Your Listing'
                : isBusy
                  ? 'Processing...'
                  : actionLabel}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
