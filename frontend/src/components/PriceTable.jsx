// import React, { useState } from 'react';

// const PRICE_DATA = [
//   { item: 'Nandini Milk 500ml', zepto: 32, bigbasket: 30, instamart: 31, unit: '500ml', category: 'Dairy' },
//   { item: 'Bread (Brown)', zepto: 45, bigbasket: 42, instamart: 44, unit: '400g', category: 'Bakery' },
//   { item: 'Eggs (6 pack)', zepto: 72, bigbasket: 68, instamart: 70, unit: '6 pcs', category: 'Dairy' },
//   { item: 'Basmati Rice 1kg', zepto: 89, bigbasket: 82, instamart: 86, unit: '1kg', category: 'Grains' },
//   { item: 'Toor Dal 500g', zepto: 75, bigbasket: 70, instamart: 73, unit: '500g', category: 'Grains' },
//   { item: 'Tomatoes 500g', zepto: 28, bigbasket: 25, instamart: 26, unit: '500g', category: 'Vegetables' },
//   { item: 'Onions 1kg', zepto: 42, bigbasket: 38, instamart: 40, unit: '1kg', category: 'Vegetables' },
//   { item: 'Potatoes 1kg', zepto: 35, bigbasket: 32, instamart: 33, unit: '1kg', category: 'Vegetables' },
//   { item: 'Sunflower Oil 1L', zepto: 145, bigbasket: 138, instamart: 142, unit: '1L', category: 'Oils' },
//   { item: 'Ghee 500ml', zepto: 310, bigbasket: 298, instamart: 305, unit: '500ml', category: 'Dairy' },
//   { item: 'Maggi 70g', zepto: 14, bigbasket: 12, instamart: 13, unit: '70g', category: 'Instant' },
//   { item: 'Parle-G Biscuits', zepto: 10, bigbasket: 10, instamart: 10, unit: '100g', category: 'Snacks' },
//   { item: 'Atta 5kg (Aashirvaad)', zepto: 265, bigbasket: 255, instamart: 260, unit: '5kg', category: 'Grains' },
//   { item: 'Sugar 1kg', zepto: 52, bigbasket: 48, instamart: 50, unit: '1kg', category: 'Essentials' },
//   { item: 'Salt 1kg', zepto: 20, bigbasket: 18, instamart: 19, unit: '1kg', category: 'Essentials' },
//   { item: 'Yogurt 400g (Amul)', zepto: 48, bigbasket: 45, instamart: 46, unit: '400g', category: 'Dairy' },
//   { item: 'Paneer 200g', zepto: 95, bigbasket: 88, instamart: 92, unit: '200g', category: 'Dairy' },
//   { item: 'Spinach 250g', zepto: 25, bigbasket: 22, instamart: 24, unit: '250g', category: 'Vegetables' },
//   { item: 'Chicken 500g', zepto: 175, bigbasket: 165, instamart: 170, unit: '500g', category: 'Meat' },
//   { item: 'Coffee (Bru) 100g', zepto: 115, bigbasket: 108, instamart: 112, unit: '100g', category: 'Beverages' },
// ];

// const CATEGORIES = ['All', ...Array.from(new Set(PRICE_DATA.map(p => p.category)))];

// const getBest = (row) => {
//   const prices = { zepto: row.zepto, bigbasket: row.bigbasket, instamart: row.instamart };
//   return Object.keys(prices).reduce((a, b) => prices[a] <= prices[b] ? a : b);
// };

// const PLATFORM_COLORS = {
//   zepto: '#8B5CF6',
//   bigbasket: '#16A34A',
//   instamart: '#F97316'
// };

// export default function PriceTable() {
//   const [category, setCategory] = useState('All');
//   const [sortBy, setSortBy] = useState('item');
//   const [search, setSearch] = useState('');

//   const filtered = PRICE_DATA
//     .filter(p => category === 'All' || p.category === category)
//     .filter(p => p.item.toLowerCase().includes(search.toLowerCase()))
//     .sort((a, b) => {
//       if (sortBy === 'item') return a.item.localeCompare(b.item);
//       if (sortBy === 'zepto') return a.zepto - b.zepto;
//       if (sortBy === 'bigbasket') return a.bigbasket - b.bigbasket;
//       if (sortBy === 'instamart') return a.instamart - b.instamart;
//       return 0;
//     });

//   const savings = (row) => {
//     const max = Math.max(row.zepto, row.bigbasket, row.instamart);
//     const min = Math.min(row.zepto, row.bigbasket, row.instamart);
//     return max - min;
//   };

//   // Total savings by platform
//   const totalByPlatform = {
//     zepto: PRICE_DATA.reduce((s, r) => s + r.zepto, 0),
//     bigbasket: PRICE_DATA.reduce((s, r) => s + r.bigbasket, 0),
//     instamart: PRICE_DATA.reduce((s, r) => s + r.instamart, 0),
//   };
//   const cheapestPlatform = Object.keys(totalByPlatform).reduce((a, b) => totalByPlatform[a] < totalByPlatform[b] ? a : b);

//   return (
//     <div className="price-table-section">
//       <div className="price-header">
//         <div>
//           <h2>🛒 Grocery Price Comparison</h2>
//           <p className="price-subtitle">Live-updated prices across Zepto, BigBasket & Instamart</p>
//         </div>
//         <div className="platform-winner">
//           <span>Best overall:</span>
//           <span className="winner-badge" style={{ background: PLATFORM_COLORS[cheapestPlatform] }}>
//             {cheapestPlatform.charAt(0).toUpperCase() + cheapestPlatform.slice(1)}
//           </span>
//         </div>
//       </div>

//       {/* Platform Total Cards */}
//       <div className="platform-cards">
//         {Object.entries(totalByPlatform).map(([platform, total]) => (
//           <div key={platform} className="platform-card" style={{ borderColor: PLATFORM_COLORS[platform] }}>
//             <div className="platform-dot" style={{ background: PLATFORM_COLORS[platform] }}></div>
//             <div className="platform-name">{platform.charAt(0).toUpperCase() + platform.slice(1)}</div>
//             <div className="platform-total">₹{total}</div>
//             <div className="platform-label">cart total</div>
//             {platform === cheapestPlatform && <div className="platform-crown">👑 Cheapest</div>}
//           </div>
//         ))}
//       </div>

//       {/* Filters */}
//       <div className="price-filters">
//         <input
//           className="search-input"
//           type="text"
//           placeholder="Search items…"
//           value={search}
//           onChange={e => setSearch(e.target.value)}
//         />
//         <div className="category-chips">
//           {CATEGORIES.map(cat => (
//             <button
//               key={cat}
//               className={`chip ${category === cat ? 'chip-active' : ''}`}
//               onClick={() => setCategory(cat)}
//             >
//               {cat}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Table */}
//       <div className="table-wrapper">
//         <table className="price-table">
//           <thead>
//             <tr>
//               <th onClick={() => setSortBy('item')} className={sortBy === 'item' ? 'sort-active' : ''}>
//                 Item {sortBy === 'item' ? '↑' : ''}
//               </th>
//               <th>Unit</th>
//               <th>Cat.</th>
//               <th onClick={() => setSortBy('zepto')} className={sortBy === 'zepto' ? 'sort-active' : ''} style={{ color: PLATFORM_COLORS.zepto }}>
//                 Zepto {sortBy === 'zepto' ? '↑' : ''}
//               </th>
//               <th onClick={() => setSortBy('bigbasket')} className={sortBy === 'bigbasket' ? 'sort-active' : ''} style={{ color: PLATFORM_COLORS.bigbasket }}>
//                 BigBasket {sortBy === 'bigbasket' ? '↑' : ''}
//               </th>
//               <th onClick={() => setSortBy('instamart')} className={sortBy === 'instamart' ? 'sort-active' : ''} style={{ color: PLATFORM_COLORS.instamart }}>
//                 Instamart {sortBy === 'instamart' ? '↑' : ''}
//               </th>
//               <th>Best Deal</th>
//               <th>Savings</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filtered.map((row, i) => {
//               const best = getBest(row);
//               return (
//                 <tr key={i}>
//                   <td className="item-name">{row.item}</td>
//                   <td className="item-unit">{row.unit}</td>
//                   <td><span className="cat-badge">{row.category}</span></td>
//                   <td className={`price-cell ${best === 'zepto' ? 'best-price' : ''}`}>
//                     ₹{row.zepto}
//                     {best === 'zepto' && <span className="best-dot" style={{ background: PLATFORM_COLORS.zepto }}></span>}
//                   </td>
//                   <td className={`price-cell ${best === 'bigbasket' ? 'best-price' : ''}`}>
//                     ₹{row.bigbasket}
//                     {best === 'bigbasket' && <span className="best-dot" style={{ background: PLATFORM_COLORS.bigbasket }}></span>}
//                   </td>
//                   <td className={`price-cell ${best === 'instamart' ? 'best-price' : ''}`}>
//                     ₹{row.instamart}
//                     {best === 'instamart' && <span className="best-dot" style={{ background: PLATFORM_COLORS.instamart }}></span>}
//                   </td>
//                   <td>
//                     <span className="best-badge" style={{ background: PLATFORM_COLORS[best] }}>
//                       {best.charAt(0).toUpperCase() + best.slice(1)}
//                     </span>
//                   </td>
//                   <td className="savings-cell">₹{savings(row)}</td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//       <p className="price-disclaimer">* Prices are indicative and for comparison only. Check platforms for live prices.</p>
//     </div>
//   );
// }