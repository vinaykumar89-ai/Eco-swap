import { Router } from 'express';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const rows = db
    .prepare(
      `SELECT l.*,
              u.name AS seller_name,
              u.email AS seller_email,
              w.created_at AS wishlisted_at
       FROM wishlist w
       JOIN listings l ON l.id = w.listing_id
       JOIN users u ON u.id = l.seller_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC, w.id DESC`
    )
    .all(req.user.id);

  const items = rows.map((row) => ({
    id: row.id,
    sellerId: row.seller_id,
    sellerName: row.seller_name,
    sellerEmail: row.seller_email,
    buyerId: row.buyer_id,
    title: row.title,
    description: row.description,
    category: row.category,
    price: row.price,
    type: row.type,
    condition: row.condition,
    imageUrl: row.image_url || '',
    status: row.status,
    isWishlisted: true,
    createdAt: row.created_at,
    soldAt: row.sold_at,
    wishlistedAt: row.wishlisted_at,
  }));

  return res.json({ items });
});

router.post('/:listingId/toggle', (req, res) => {
  const listingId = Number(req.params.listingId);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const listing = db
    .prepare('SELECT id FROM listings WHERE id = ?')
    .get(listingId);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const existing = db
    .prepare('SELECT id FROM wishlist WHERE user_id = ? AND listing_id = ?')
    .get(req.user.id, listingId);

  if (existing) {
    db.prepare('DELETE FROM wishlist WHERE id = ?').run(existing.id);
    return res.json({
      wishlisted: false,
      message: 'Removed from Wishlist.',
    });
  }

  db.prepare('INSERT INTO wishlist (user_id, listing_id) VALUES (?, ?)').run(
    req.user.id,
    listingId
  );
  return res.json({
    wishlisted: true,
    message: 'Saved to Wishlist!',
  });
});

router.delete('/:listingId', (req, res) => {
  const listingId = Number(req.params.listingId);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  db.prepare('DELETE FROM wishlist WHERE user_id = ? AND listing_id = ?').run(
    req.user.id,
    listingId
  );

  return res.json({
    wishlisted: false,
    message: 'Removed from Wishlist.',
  });
});

export default router;
