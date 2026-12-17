import { Router } from 'express';
import { db } from '../db/index.js';
import { requireAuth, sanitizeUser } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const userRow = db
    .prepare(
      'SELECT id, name, email, username, role, credits, verified, created_at FROM users WHERE id = ?'
    )
    .get(req.user.id);

  if (!userRow) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const soldRow = db
    .prepare(
      'SELECT COUNT(*) AS count FROM transactions WHERE seller_id = ?'
    )
    .get(req.user.id);

  const wishlistRow = db
    .prepare('SELECT COUNT(*) AS count FROM wishlist WHERE user_id = ?')
    .get(req.user.id);

  const myListingsRows = db
    .prepare(
      `SELECT l.*, u.name AS seller_name, u.email AS seller_email
       FROM listings l
       JOIN users u ON u.id = l.seller_id
       WHERE l.seller_id = ? AND l.status = 'active'
       ORDER BY l.created_at DESC, l.id DESC`
    )
    .all(req.user.id);

  const txRows = db
    .prepare(
      `SELECT t.*,
              buyer.name AS buyer_name,
              seller.name AS seller_name
       FROM transactions t
       JOIN users buyer ON buyer.id = t.buyer_id
       JOIN users seller ON seller.id = t.seller_id
       WHERE t.buyer_id = ? OR t.seller_id = ?
       ORDER BY t.created_at DESC, t.id DESC
       LIMIT 25`
    )
    .all(req.user.id, req.user.id);

  const recentActivity = txRows.map((tx) => {
    const isSeller = tx.seller_id === req.user.id;
    let actionLabel = 'Purchased';
    if (isSeller) {
      actionLabel =
        tx.listing_type === 'donate'
          ? 'Donated'
          : tx.listing_type === 'swap'
            ? 'Swapped'
            : 'Sold';
    } else if (tx.listing_type === 'donate') {
      actionLabel = 'Claimed';
    } else if (tx.listing_type === 'swap') {
      actionLabel = 'Swapped';
    }

    return {
      id: tx.id,
      listingId: tx.listing_id,
      title: tx.listing_title,
      category: tx.listing_category,
      listingType: tx.listing_type,
      role: isSeller ? 'seller' : 'buyer',
      action: actionLabel,
      amount: tx.amount,
      creditDelta: isSeller ? tx.amount : -tx.amount,
      counterpartyName: isSeller ? tx.buyer_name : tx.seller_name,
      createdAt: tx.created_at,
    };
  });

  const myListings = myListingsRows.map((row) => ({
    id: row.id,
    sellerId: row.seller_id,
    sellerName: row.seller_name,
    sellerEmail: row.seller_email,
    title: row.title,
    description: row.description,
    category: row.category,
    price: row.price,
    type: row.type,
    condition: row.condition,
    imageUrl: row.image_url || '',
    status: row.status,
    createdAt: row.created_at,
  }));

  return res.json({
    user: sanitizeUser(userRow),
    stats: {
      credits: userRow.credits,
      itemsSold: soldRow?.count || 0,
      wishlistCount: wishlistRow?.count || 0,
    },
    myListings,
    recentActivity,
  });
});

export default router;
