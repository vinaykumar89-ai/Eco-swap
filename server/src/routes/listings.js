import { Router } from 'express';
import { db } from '../db/index.js';
import { config } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../utils/upload.js';

const router = Router();

router.use(requireAuth);

function formatListing(row) {
  if (!row) return null;
  return {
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
    isWishlisted: Boolean(row.is_wishlisted),
    createdAt: row.created_at,
    soldAt: row.sold_at,
  };
}

function getListingById(id, userId) {
  const row = db
    .prepare(
      `SELECT l.*,
              u.name AS seller_name,
              u.email AS seller_email,
              EXISTS(SELECT 1 FROM wishlist w WHERE w.user_id = ? AND w.listing_id = l.id) AS is_wishlisted
       FROM listings l
       JOIN users u ON u.id = l.seller_id
       WHERE l.id = ?`
    )
    .get(userId, id);
  return formatListing(row);
}

function validateListingPayload(body) {
  const { title, description, category, price, type, condition, imageUrl } =
    body || {};

  if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 100) {
    return { error: 'Title must be between 2 and 100 characters.' };
  }

  if (
    typeof description !== 'string' ||
    description.trim().length < 5 ||
    description.trim().length > 1000
  ) {
    return { error: 'Description must be between 5 and 1000 characters.' };
  }

  if (!config.categories.includes(category)) {
    return { error: 'Please select a valid category.' };
  }

  if (!config.listingTypes.includes(type)) {
    return { error: 'Please select a valid listing type.' };
  }

  if (!config.conditions.includes(condition)) {
    return { error: 'Please select a valid item condition.' };
  }

  let normalizedPrice = 0;
  if (type === 'buy') {
    const parsed = Number(price);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100000) {
      return {
        error: 'Credit price must be a whole number between 1 and 100,000.',
      };
    }
    normalizedPrice = parsed;
  }

  let cleanImageUrl = '';
  if (typeof imageUrl === 'string' && imageUrl.trim()) {
    const trimmed = imageUrl.trim();
    const isLocalUpload = trimmed.startsWith('/uploads/');
    const isHttpUrl = /^https?:\/\/.+/i.test(trimmed);
    if (!isLocalUpload && !isHttpUrl) {
      return {
        error: 'Image URL must start with http://, https://, or be an uploaded image.',
      };
    }
    cleanImageUrl = trimmed;
  }

  return {
    data: {
      title: title.trim(),
      description: description.trim(),
      category,
      price: normalizedPrice,
      type,
      condition,
      imageUrl: cleanImageUrl,
    },
  };
}

router.post('/upload-image', (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        error: err.message || 'Image upload failed.',
      });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }
    return res.status(201).json({
      imageUrl: `/uploads/${req.file.filename}`,
    });
  });
});

router.get('/recent', (req, res) => {
  const rows = db
    .prepare(
      `SELECT l.*,
              u.name AS seller_name,
              u.email AS seller_email,
              EXISTS(SELECT 1 FROM wishlist w WHERE w.user_id = ? AND w.listing_id = l.id) AS is_wishlisted
       FROM listings l
       JOIN users u ON u.id = l.seller_id
       WHERE l.status = 'active'
       ORDER BY l.created_at DESC, l.id DESC
       LIMIT 6`
    )
    .all(req.user.id);

  return res.json({ listings: rows.map(formatListing) });
});

router.get('/', (req, res) => {
  const {
    search = '',
    category = 'All',
    type = 'all',
    sort = 'newest',
  } = req.query;

  const where = ["l.status = 'active'"];
  const params = [req.user.id];

  if (typeof search === 'string' && search.trim()) {
    where.push('(LOWER(l.title) LIKE ? OR LOWER(l.description) LIKE ?)');
    const term = `%${search.trim().toLowerCase()}%`;
    params.push(term, term);
  }

  if (category && category !== 'All' && config.categories.includes(category)) {
    where.push('l.category = ?');
    params.push(category);
  }

  if (type && type !== 'all' && config.listingTypes.includes(type)) {
    where.push('l.type = ?');
    params.push(type);
  }

  let orderBy = 'l.created_at DESC, l.id DESC';
  if (sort === 'price_asc') {
    orderBy = 'l.price ASC, l.id DESC';
  } else if (sort === 'price_desc') {
    orderBy = 'l.price DESC, l.id DESC';
  } else if (sort === 'title_asc') {
    orderBy = 'LOWER(l.title) ASC, l.id DESC';
  }

  const rows = db
    .prepare(
      `SELECT l.*,
              u.name AS seller_name,
              u.email AS seller_email,
              EXISTS(SELECT 1 FROM wishlist w WHERE w.user_id = ? AND w.listing_id = l.id) AS is_wishlisted
       FROM listings l
       JOIN users u ON u.id = l.seller_id
       WHERE ${where.join(' AND ')}
       ORDER BY ${orderBy}`
    )
    .all(...params);

  return res.json({ listings: rows.map(formatListing) });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const listing = getListingById(id, req.user.id);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  return res.json({ listing });
});

router.post('/', (req, res) => {
  const validation = validateListingPayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const { title, description, category, price, type, condition, imageUrl } =
    validation.data;

  const result = db
    .prepare(
      `INSERT INTO listings (seller_id, title, description, category, price, type, condition, image_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`
    )
    .run(
      req.user.id,
      title,
      description,
      category,
      price,
      type,
      condition,
      imageUrl || null
    );

  const listing = getListingById(result.lastInsertRowid, req.user.id);
  return res.status(201).json({
    listing,
    message: 'Listing published to the campus marketplace!',
  });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  if (existing.seller_id !== req.user.id && req.user.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'You do not have permission to edit this listing.' });
  }

  if (existing.status !== 'active') {
    return res
      .status(400)
      .json({ error: 'Completed or sold listings cannot be edited.' });
  }

  const validation = validateListingPayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const { title, description, category, price, type, condition, imageUrl } =
    validation.data;

  db.prepare(
    `UPDATE listings
     SET title = ?, description = ?, category = ?, price = ?, type = ?, condition = ?, image_url = ?
     WHERE id = ?`
  ).run(
    title,
    description,
    category,
    price,
    type,
    condition,
    imageUrl || null,
    id
  );

  const updated = getListingById(id, req.user.id);
  return res.json({
    listing: updated,
    message: 'Listing updated successfully.',
  });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  if (existing.seller_id !== req.user.id && req.user.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'You do not have permission to delete this listing.' });
  }

  db.prepare('DELETE FROM listings WHERE id = ?').run(id);
  return res.json({ message: 'Listing deleted successfully.' });
});

router.post('/:id/buy', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  try {
    db.exec('BEGIN IMMEDIATE');

    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
    if (!listing) {
      db.exec('ROLLBACK');
      return res.status(404).json({ error: 'Listing not found.' });
    }

    if (listing.status !== 'active') {
      db.exec('ROLLBACK');
      return res
        .status(409)
        .json({ error: 'This item has already been claimed or sold.' });
    }

    if (listing.seller_id === req.user.id) {
      db.exec('ROLLBACK');
      return res
        .status(400)
        .json({ error: 'You cannot buy or claim your own listing.' });
    }

    const buyer = db
      .prepare('SELECT id, credits FROM users WHERE id = ?')
      .get(req.user.id);
    if (!buyer) {
      db.exec('ROLLBACK');
      return res.status(404).json({ error: 'Buyer account not found.' });
    }

    const cost = listing.type === 'buy' ? listing.price : 0;
    if (buyer.credits < cost) {
      db.exec('ROLLBACK');
      return res.status(400).json({
        error: `Insufficient Eco Credits. You need ${cost} Credits, but you currently have ${buyer.credits} Credits.`,
      });
    }

    if (cost > 0) {
      db.prepare('UPDATE users SET credits = credits - ? WHERE id = ?').run(
        cost,
        buyer.id
      );
      db.prepare('UPDATE users SET credits = credits + ? WHERE id = ?').run(
        cost,
        listing.seller_id
      );
    }

    db.prepare(
      `UPDATE listings
       SET status = 'sold', buyer_id = ?, sold_at = datetime('now')
       WHERE id = ? AND status = 'active'`
    ).run(buyer.id, listing.id);

    db.prepare(
      'DELETE FROM wishlist WHERE user_id = ? AND listing_id = ?'
    ).run(buyer.id, listing.id);

    const txResult = db
      .prepare(
        `INSERT INTO transactions (listing_id, listing_title, listing_category, listing_type, buyer_id, seller_id, amount)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        listing.id,
        listing.title,
        listing.category,
        listing.type,
        buyer.id,
        listing.seller_id,
        cost
      );

    db.exec('COMMIT');

    const updatedBuyer = db
      .prepare(
        'SELECT id, name, email, username, role, credits, verified, created_at FROM users WHERE id = ?'
      )
      .get(buyer.id);

    const actionMessage =
      listing.type === 'buy'
        ? `Purchased "${listing.title}" for ${cost} Eco Credits!`
        : listing.type === 'swap'
          ? `Swap request confirmed for "${listing.title}"!`
          : `Claimed "${listing.title}"!`;

    return res.json({
      message: actionMessage,
      transactionId: txResult.lastInsertRowid,
      credits: updatedBuyer.credits,
      user: {
        id: updatedBuyer.id,
        name: updatedBuyer.name,
        email: updatedBuyer.email,
        username: updatedBuyer.username,
        role: updatedBuyer.role,
        credits: updatedBuyer.credits,
        verified: Boolean(updatedBuyer.verified),
        createdAt: updatedBuyer.created_at,
      },
    });
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback errors if transaction wasn't open
    }
    return res.status(500).json({
      error: 'Could not complete transaction. Please try again.',
      details: err.message,
    });
  }
});

export default router;
