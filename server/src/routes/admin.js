import { Router } from 'express';
import { db } from '../db/index.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', (_req, res) => {
  const students = db
    .prepare(
      `SELECT u.id,
              u.name,
              u.email,
              u.credits,
              u.verified,
              u.created_at,
              (SELECT COUNT(*) FROM listings l WHERE l.seller_id = u.id AND l.status = 'active') AS active_listings,
              (SELECT COUNT(*) FROM transactions t WHERE t.seller_id = u.id) AS items_sold,
              (SELECT COUNT(*) FROM transactions t WHERE t.buyer_id = u.id) AS items_purchased
       FROM users u
       WHERE u.role = 'student'
       ORDER BY u.created_at DESC, u.id DESC`
    )
    .all();

  const listings = db
    .prepare(
      `SELECT l.*,
              seller.name AS seller_name,
              seller.email AS seller_email,
              buyer.name AS buyer_name
       FROM listings l
       JOIN users seller ON seller.id = l.seller_id
       LEFT JOIN users buyer ON buyer.id = l.buyer_id
       ORDER BY CASE WHEN l.status = 'active' THEN 0 ELSE 1 END, l.created_at DESC, l.id DESC`
    )
    .all();

  const lostFound = db
    .prepare(
      `SELECT lf.*, u.name AS poster_name
       FROM lost_found lf
       JOIN users u ON u.id = lf.user_id
       ORDER BY CASE WHEN lf.status = 'open' THEN 0 ELSE 1 END, lf.created_at DESC, lf.id DESC`
    )
    .all();

  const txCount = db
    .prepare('SELECT COUNT(*) AS count FROM transactions')
    .get()?.count || 0;

  const totalCredits = students.reduce((sum, s) => sum + s.credits, 0);

  return res.json({
    stats: {
      totalStudents: students.length,
      totalCredits,
      activeListings: listings.filter((l) => l.status === 'active').length,
      soldListings: listings.filter((l) => l.status === 'sold').length,
      totalTransactions: txCount,
      openLostFound: lostFound.filter((p) => p.status === 'open').length,
    },
    students: students.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      credits: s.credits,
      verified: Boolean(s.verified),
      activeListings: s.active_listings,
      itemsSold: s.items_sold,
      itemsPurchased: s.items_purchased,
      createdAt: s.created_at,
    })),
    listings: listings.map((l) => ({
      id: l.id,
      sellerId: l.seller_id,
      sellerName: l.seller_name,
      sellerEmail: l.seller_email,
      buyerName: l.buyer_name || null,
      title: l.title,
      description: l.description,
      category: l.category,
      price: l.price,
      type: l.type,
      condition: l.condition,
      imageUrl: l.image_url || '',
      status: l.status,
      createdAt: l.created_at,
      soldAt: l.sold_at,
    })),
    lostFound: lostFound.map((p) => ({
      id: p.id,
      userId: p.user_id,
      posterName: p.poster_name,
      title: p.title,
      type: p.type,
      location: p.location,
      description: p.description,
      contactEmail: p.contact_email,
      status: p.status,
      createdAt: p.created_at,
    })),
  });
});

export default router;
