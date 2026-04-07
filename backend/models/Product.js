const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Dairy', 'Bakery', 'Grains', 'Vegetables', 'Oils', 'Instant', 'Snacks', 'Essentials', 'Meat', 'Beverages'],
      default: 'Essentials',
    },
    prices: {
      zepto:      { type: Number, required: true, min: 0 },
      bigbasket:  { type: Number, required: true, min: 0 },
      instamart:  { type: Number, required: true, min: 0 },
    },
    // Optional deep-link URLs for each platform.
    // If empty/missing, the price cell renders as plain text (no link).
    links: {
      zepto:      { type: String, default: '' },
      bigbasket:  { type: String, default: '' },
      instamart:  { type: String, default: '' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Virtual: which platform is cheapest for this product
productSchema.virtual('cheapestPlatform').get(function () {
  const p = this.prices;
  return Object.keys(p).reduce((a, b) => (p[a] <= p[b] ? a : b));
});

// Virtual: max savings on this product
productSchema.virtual('maxSavings').get(function () {
  const vals = Object.values(this.prices);
  return Math.max(...vals) - Math.min(...vals);
});

module.exports = mongoose.model('Product', productSchema);
