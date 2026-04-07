const express = require('express');
const router  = express.Router();
const Product = require('../models/Product');
const { authenticate: protect, requireAdmin: adminOnly } = require('../middleware/auth');

// ─── Seed data with platform deep-links ───────────────────────────────────────
// Links point to real search/product pages on each platform.
// Any platform field left '' will render as plain non-clickable text in the UI.
const SEED_PRODUCTS = [
  {
    name: 'Nandini Milk 500ml', unit: '500ml', category: 'Dairy',
    prices: { zepto: 24, bigbasket: 24, instamart: 24 },
    links: {
      zepto:     'https://www.zepto.com/pn/nandini-toned-fresh-milk-pouch/pvid/25eb526c-9c26-48cd-95a3-8e4058910f8a',
      bigbasket: 'https://www.bigbasket.com/pd/40149832/nandini-pasteurised-toned-milk-500-ml-pouch/?nc=extended_list&t_pos_sec=2&t_pos_item=2&t_s=Pasteurised+Toned+Milk',
      instamart: 'https://www.swiggy.com/instamart/item/61WDNU5G4B',
    },
  },
  {
    name: 'Bread', unit: '400g', category: 'Bakery',
    prices: { zepto: 45, bigbasket: 42, instamart: 44 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=brown+bread',
      bigbasket: 'https://www.bigbasket.com/ps/?q=brown+bread',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=brown+bread',
    },
  },
  {
    name: 'Eggs (6 pack)', unit: '6 pcs', category: 'Dairy',
    prices: { zepto: 72, bigbasket: 68, instamart: 70 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=eggs+6+pack',
      bigbasket: 'https://www.bigbasket.com/ps/?q=eggs+6+pack',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=eggs',
    },
  },
  {
    name: 'Basmati Rice 1kg', unit: '1kg', category: 'Grains',
    prices: { zepto: 89, bigbasket: 82, instamart: 86 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=basmati+rice+1kg',
      bigbasket: 'https://www.bigbasket.com/ps/?q=basmati+rice+1kg',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=basmati+rice',
    },
  },
  {
    name: 'Toor Dal 500g', unit: '500g', category: 'Grains',
    prices: { zepto: 75, bigbasket: 70, instamart: 73 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=toor+dal+500g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=toor+dal+500g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=toor+dal',
    },
  },
  {
    name: 'Tomatoes 500g', unit: '500g', category: 'Vegetables',
    prices: { zepto: 28, bigbasket: 25, instamart: 26 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=tomatoes',
      bigbasket: 'https://www.bigbasket.com/ps/?q=tomatoes',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=tomatoes',
    },
  },
  {
    name: 'Onions 1kg', unit: '1kg', category: 'Vegetables',
    prices: { zepto: 42, bigbasket: 38, instamart: 40 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=onions+1kg',
      bigbasket: 'https://www.bigbasket.com/ps/?q=onion+1kg',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=onions',
    },
  },
  {
    name: 'Potatoes 1kg', unit: '1kg', category: 'Vegetables',
    prices: { zepto: 35, bigbasket: 32, instamart: 33 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=potatoes+1kg',
      bigbasket: 'https://www.bigbasket.com/ps/?q=potato+1kg',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=potatoes',
    },
  },
  {
    name: 'Sunflower Oil 1L', unit: '1L', category: 'Oils',
    prices: { zepto: 145, bigbasket: 138, instamart: 142 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=sunflower+oil+1l',
      bigbasket: 'https://www.bigbasket.com/ps/?q=sunflower+oil+1l',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=sunflower+oil',
    },
  },
  {
    name: 'Ghee 500ml', unit: '500ml', category: 'Dairy',
    prices: { zepto: 310, bigbasket: 298, instamart: 305 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=ghee+500ml',
      bigbasket: 'https://www.bigbasket.com/ps/?q=ghee+500g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=ghee+500ml',
    },
  },
  {
    name: 'Maggi 70g', unit: '70g', category: 'Instant',
    prices: { zepto: 14, bigbasket: 12, instamart: 13 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=maggi+noodles+70g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=maggi+70g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=maggi',
    },
  },
  {
    name: 'Parle-G Biscuits', unit: '100g', category: 'Snacks',
    prices: { zepto: 10, bigbasket: 10, instamart: 10 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=parle+g+biscuits',
      bigbasket: 'https://www.bigbasket.com/ps/?q=parle+g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=parle+g',
    },
  },
  {
    name: 'Atta 5kg (Aashirvaad)', unit: '5kg', category: 'Grains',
    prices: { zepto: 265, bigbasket: 255, instamart: 260 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=aashirvaad+atta+5kg',
      bigbasket: 'https://www.bigbasket.com/ps/?q=aashirvaad+atta+5kg',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=aashirvaad+atta',
    },
  },
  {
    name: 'Sugar 1kg', unit: '1kg', category: 'Essentials',
    prices: { zepto: 52, bigbasket: 48, instamart: 50 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=sugar+1kg',
      bigbasket: 'https://www.bigbasket.com/ps/?q=sugar+1kg',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=sugar',
    },
  },
  {
    name: 'Salt 1kg', unit: '1kg', category: 'Essentials',
    prices: { zepto: 20, bigbasket: 18, instamart: 19 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=salt+1kg',
      bigbasket: 'https://www.bigbasket.com/ps/?q=salt+1kg',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=salt',
    },
  },
  {
    name: 'Yogurt 400g (Amul)', unit: '400g', category: 'Dairy',
    prices: { zepto: 48, bigbasket: 45, instamart: 46 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=amul+yogurt+400g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=amul+yogurt',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=amul+dahi',
    },
  },
  {
    name: 'Paneer 200g', unit: '200g', category: 'Dairy',
    prices: { zepto: 95, bigbasket: 88, instamart: 92 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=paneer+200g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=paneer+200g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=paneer',
    },
  },
  {
    name: 'Spinach 250g', unit: '250g', category: 'Vegetables',
    prices: { zepto: 25, bigbasket: 22, instamart: 24 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=spinach',
      bigbasket: 'https://www.bigbasket.com/ps/?q=spinach',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=spinach',
    },
  },
  {
    name: 'Chicken 500g', unit: '500g', category: 'Meat',
    prices: { zepto: 175, bigbasket: 165, instamart: 170 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=chicken+500g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=chicken+500g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=chicken',
    },
  },
  {
    name: 'Coffee (Bru) 100g', unit: '100g', category: 'Beverages',
    prices: { zepto: 115, bigbasket: 108, instamart: 112 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=bru+coffee+100g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=bru+coffee+100g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=bru+coffee',
    },
  },
  {
    name: 'Green Tea 25 bags', unit: '25 bags', category: 'Beverages',
    prices: { zepto: 85, bigbasket: 78, instamart: 82 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=green+tea+bags',
      bigbasket: 'https://www.bigbasket.com/ps/?q=green+tea+bags',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=green+tea',
    },
  },
  {
    name: 'Mustard Oil 1L', unit: '1L', category: 'Oils',
    prices: { zepto: 165, bigbasket: 158, instamart: 162 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=mustard+oil+1l',
      bigbasket: 'https://www.bigbasket.com/ps/?q=mustard+oil+1l',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=mustard+oil',
    },
  },
  {
    name: 'Chana Dal 500g', unit: '500g', category: 'Grains',
    prices: { zepto: 68, bigbasket: 62, instamart: 65 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=chana+dal+500g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=chana+dal+500g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=chana+dal',
    },
  },
  {
    name: 'Butter 100g (Amul)', unit: '100g', category: 'Dairy',
    prices: { zepto: 58, bigbasket: 54, instamart: 56 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=amul+butter+100g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=amul+butter+100g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=amul+butter',
    },
  },
  {
    name: 'Chips (Lays 26g)', unit: '26g', category: 'Snacks',
    prices: { zepto: 20, bigbasket: 18, instamart: 20 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=lays+chips+26g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=lays+chips',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=lays+chips',
    },
  },
  {
    name: 'Instant Oats 500g', unit: '500g', category: 'Instant',
    prices: { zepto: 110, bigbasket: 99, instamart: 105 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=instant+oats+500g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=oats+500g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=oats',
    },
  },
  {
    name: 'Turmeric Powder 100g', unit: '100g', category: 'Essentials',
    prices: { zepto: 38, bigbasket: 34, instamart: 36 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=turmeric+powder+100g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=turmeric+powder+100g',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=turmeric+powder',
    },
  },
  {
    name: 'Red Chilli Powder 100g', unit: '100g', category: 'Essentials',
    prices: { zepto: 42, bigbasket: 38, instamart: 40 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=red+chilli+powder+100g',
      bigbasket: 'https://www.bigbasket.com/ps/?q=red+chilli+powder',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=chilli+powder',
    },
  },
  {
    name: 'Capsicum 2 pcs', unit: '2 pcs', category: 'Vegetables',
    prices: { zepto: 35, bigbasket: 30, instamart: 32 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=capsicum',
      bigbasket: 'https://www.bigbasket.com/ps/?q=capsicum',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=capsicum',
    },
  },
  {
    name: 'Banana (dozen)', unit: '12 pcs', category: 'Vegetables',
    prices: { zepto: 52, bigbasket: 45, instamart: 48 },
    links: {
      zepto:     'https://www.zeptonow.com/search?query=banana+dozen',
      bigbasket: 'https://www.bigbasket.com/ps/?q=banana',
      instamart: 'https://www.swiggy.com/instamart/search?custom_back=true&query=banana',
    },
  },
];

// ─── GET /api/products ────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const query = { isActive: true };
    if (category && category !== 'All') query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };
    const products = await Product.find(query).sort({ category: 1, name: 1 });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/products/categories ─────────────────────────────────────────────
router.get('/categories', async (req, res) => {
  try {
    const cats = await Product.distinct('category', { isActive: true });
    res.json(['All', ...cats.sort()]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/products/seed ───────────────────────────────────────────────────
// Admin only — wipes and re-seeds so existing records also get the links field.
router.post('/seed', protect, adminOnly, async (req, res) => {
  try {
    const { force } = req.query; // ?force=true re-seeds even if products exist
    const count = await Product.countDocuments();
    if (count > 0 && force !== 'true') {
      return res.json({ message: `Already seeded — ${count} products exist. Use ?force=true to re-seed.`, seeded: false });
    }
    await Product.deleteMany({});
    await Product.insertMany(SEED_PRODUCTS);
    res.status(201).json({ message: `Seeded ${SEED_PRODUCTS.length} products with links.`, seeded: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Seed failed: ' + err.message });
  }
});

// ─── POST /api/products ────────────────────────────────────────────────────────
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, unit, category, prices, links } = req.body;
    if (!name || !unit || !prices?.zepto || !prices?.bigbasket || !prices?.instamart) {
      return res.status(400).json({ message: 'name, unit, and all three prices are required' });
    }
    const product = await Product.create({ name, unit, category, prices, links: links || {} });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── PUT /api/products/:id ─────────────────────────────────────────────────────
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── DELETE /api/products/:id ──────────────────────────────────────────────────
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
