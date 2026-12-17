import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';
import { db, initDatabase } from './index.js';
import { config } from '../config.js';

export function seedDatabase({ force = false } = {}) {
  initDatabase();

  const existingUsers = db
    .prepare('SELECT COUNT(*) AS count FROM users')
    .get()?.count;

  if (existingUsers > 0 && !force) {
    return { seeded: false, reason: 'Database already contains data.' };
  }

  try {
    db.exec('BEGIN IMMEDIATE');

    if (force) {
      db.exec(`
        DELETE FROM wishlist;
        DELETE FROM transactions;
        DELETE FROM lost_found;
        DELETE FROM listings;
        DELETE FROM users;
      `);
    }

    const adminHash = bcrypt.hashSync(config.adminPassword, 10);
    const studentHash = bcrypt.hashSync('Student@123', 10);

    const insertUser = db.prepare(`
      INSERT INTO users (name, email, username, password_hash, role, credits, verified)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);

    insertUser.run(
      'EcoSwap Administrator',
      'admin@ecoswap.edu',
      config.adminUsername.toLowerCase(),
      adminHash,
      'admin',
      0
    );

    const ananyaRes = insertUser.run(
      'Ananya Sharma',
      'ananya@mit.edu',
      null,
      studentHash,
      'student',
      430
    );
    const ananyaId = Number(ananyaRes.lastInsertRowid);

    const rohanRes = insertUser.run(
      'Rohan Verma',
      'rohan@iitb.ac.in',
      null,
      studentHash,
      'student',
      570
    );
    const rohanId = Number(rohanRes.lastInsertRowid);

    const insertListing = db.prepare(`
      INSERT INTO listings (
        seller_id, buyer_id, title, description, category, price, type, condition, image_url, status, created_at, sold_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), ?)
    `);

    // Historical sold listings for realistic My Recent Activity
    const soldBookRes = insertListing.run(
      ananyaId,
      rohanId,
      'Discrete Mathematics Textbook',
      '8th Edition hardcover with clean pages and zero highlighting. Great for CS sophomores.',
      'Books',
      50,
      'buy',
      'Like New',
      null,
      'sold',
      '-6 days',
      new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    );

    const soldMouseRes = insertListing.run(
      rohanId,
      ananyaId,
      'Wireless Ergonomic Mouse',
      'Silent-click rechargeable wireless mouse with USB receiver, barely used this semester.',
      'Electronics',
      120,
      'buy',
      'Like New',
      null,
      'sold',
      '-5 days',
      new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    );

    const insertTx = db.prepare(`
      INSERT INTO transactions (listing_id, listing_title, listing_category, listing_type, buyer_id, seller_id, amount, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
    `);

    insertTx.run(
      Number(soldBookRes.lastInsertRowid),
      'Discrete Mathematics Textbook',
      'Books',
      'buy',
      rohanId,
      ananyaId,
      50,
      '-4 days'
    );

    insertTx.run(
      Number(soldMouseRes.lastInsertRowid),
      'Wireless Ergonomic Mouse',
      'Electronics',
      'buy',
      ananyaId,
      rohanId,
      120,
      '-2 days'
    );

    // Active campus listings
    const engMathRes = insertListing.run(
      rohanId,
      null,
      'Engineering Mathematics',
      'Comprehensive Higher Engineering Mathematics textbook covering Laplace transforms, Fourier series, and linear algebra. Clean condition with solved practice sheets.',
      'Books',
      50,
      'buy',
      'Like New',
      null,
      'active',
      '-1 hours',
      null
    );

    const calcRes = insertListing.run(
      ananyaId,
      null,
      'Scientific Calculator',
      'Casio fx-991EX ClassWiz non-programmable scientific calculator. Approved for university exams, fresh battery installed.',
      'Electronics',
      120,
      'buy',
      'Good',
      null,
      'active',
      '-2 hours',
      null
    );

    insertListing.run(
      ananyaId,
      null,
      'Chemistry Lab Coat & Safety Goggles',
      'Medium size 100% cotton white lab coat paired with anti-splash safety goggles. Freshly laundered and ready for freshman lab sessions.',
      'Lab Equipment',
      80,
      'buy',
      'Like New',
      null,
      'active',
      '-4 hours',
      null
    );

    insertListing.run(
      rohanId,
      null,
      'Digital Multimeter & Breadboard Kit',
      'Includes digital multimeter with test probes, 830-point solderless breadboard, and jumper wire pack for electronics lab.',
      'Lab Equipment',
      150,
      'buy',
      'Good',
      null,
      'active',
      '-6 hours',
      null
    );

    insertListing.run(
      ananyaId,
      null,
      'First-Year Engineering Study Bundle',
      'Complete semester bundle: Physics notes binder, Engineering Graphics drafting mini-drafter, and 2 grid notebooks.',
      'Bundles',
      200,
      'buy',
      'Good',
      null,
      'active',
      '-8 hours',
      null
    );

    insertListing.run(
      rohanId,
      null,
      'Data Structures & Algorithms Textbook',
      'Looking to swap for an Operating Systems or Computer Networks textbook for next semester.',
      'Books',
      0,
      'swap',
      'Like New',
      null,
      'active',
      '-10 hours',
      null
    );

    insertListing.run(
      ananyaId,
      null,
      'USB-C Hub & HDMI Adapter',
      'Graduating soon and donating a working 4-in-1 USB-C hub with HDMI and USB-A ports to any fellow student who needs it.',
      'Electronics',
      0,
      'donate',
      'Good',
      null,
      'active',
      '-12 hours',
      null
    );

    const arduinoRes = insertListing.run(
      rohanId,
      null,
      'Arduino Uno Starter Bundle',
      'Arduino Uno R3 board, USB cable, ultrasonic sensor, servo motor, LEDs, and resistors in a compact organizer box.',
      'Bundles',
      180,
      'buy',
      'Like New',
      null,
      'active',
      '-14 hours',
      null
    );

    // Seed Wishlist items
    const insertWishlist = db.prepare(
      'INSERT INTO wishlist (user_id, listing_id) VALUES (?, ?)'
    );
    insertWishlist.run(ananyaId, Number(engMathRes.lastInsertRowid));
    insertWishlist.run(ananyaId, Number(arduinoRes.lastInsertRowid));
    insertWishlist.run(rohanId, Number(calcRes.lastInsertRowid));

    // Seed Lost & Found posts
    const insertLostFound = db.prepare(`
      INSERT INTO lost_found (user_id, title, type, location, description, contact_email, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
    `);

    insertLostFound.run(
      ananyaId,
      'Blue Hydro Flask Water Bottle',
      'lost',
      'Central Library — 2nd Floor Quiet Zone',
      '32oz insulated blue bottle with a green EcoSwap campus sticker near the base. Left by the window study desks around 4:00 PM.',
      'ananya@mit.edu',
      'open',
      '-3 hours'
    );

    insertLostFound.run(
      rohanId,
      'Casio Digital Wristwatch',
      'found',
      'Engineering Block B — Room 204',
      'Found on the front desk right after the afternoon Circuits & Signals lecture. Kept safely with the Block B reception desk.',
      'rohan@iitb.ac.in',
      'open',
      '-5 hours'
    );

    insertLostFound.run(
      rohanId,
      'Campus Student ID Card',
      'lost',
      'Main Cafeteria — Outdoor Patio',
      'Lanyard with student ID card dropped near the coffee counter or outdoor seating benches.',
      'rohan@iitb.ac.in',
      'open',
      '-1 day'
    );

    insertLostFound.run(
      ananyaId,
      'Dell 65W USB-C Laptop Charger',
      'found',
      'Main Auditorium Lobby',
      'Found near row G after the campus sustainability seminar and successfully returned to its owner.',
      'ananya@mit.edu',
      'resolved',
      '-3 days'
    );

    db.exec('COMMIT');
    return { seeded: true };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore
    }
    throw err;
  }
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  const force = process.argv.includes('--force');
  const result = seedDatabase({ force });
  console.log(
    result.seeded
      ? 'EcoSwap database seeded successfully.'
      : `Seed skipped: ${result.reason}`
  );
}
