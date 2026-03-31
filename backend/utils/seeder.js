const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

const connectDB = require('../config/db');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();

    console.log('Data cleared...');

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@ecom.com',
        password: 'admin123',
        role: 'admin',
      },
      {
        name: 'Tech Store',
        email: 'seller@ecom.com',
        password: 'seller123',
        role: 'seller',
        storeName: 'TechWorld Electronics',
        storeDescription: 'Premium electronics and gadgets store',
        isVerifiedSeller: true,
      },
      {
        name: 'Fashion Hub',
        email: 'seller2@ecom.com',
        password: 'seller123',
        role: 'seller',
        storeName: 'Fashion Hub',
        storeDescription: 'Trendy fashion for everyone',
        isVerifiedSeller: true,
      },
      {
        name: 'John Doe',
        email: 'user@ecom.com',
        password: 'user123',
        role: 'user',
        addresses: [{
          fullName: 'John Doe',
          phone: '9876543210',
          addressLine1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          isDefault: true,
        }],
      },
    ]);

    console.log('Users seeded...');

    // Create categories
    const categories = await Category.create([
      { name: 'Electronics', description: 'Electronic devices and gadgets' },
      { name: 'Fashion', description: 'Clothing, shoes, and accessories' },
      { name: 'Home & Kitchen', description: 'Home appliances and kitchen essentials' },
      { name: 'Books', description: 'Books, magazines, and stationery' },
      { name: 'Sports & Outdoors', description: 'Sports equipment and outdoor gear' },
      { name: 'Beauty & Health', description: 'Beauty products and health supplements' },
      { name: 'Toys & Games', description: 'Toys, games, and entertainment' },
      { name: 'Automotive', description: 'Car accessories and automotive parts' },
    ]);

    console.log('Categories seeded...');

    // Create products
    const seller1 = users[1];
    const seller2 = users[2];

    await Product.create([
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and comfortable over-ear design. Features Bluetooth 5.0, built-in microphone for calls, and foldable design for easy storage.',
        price: 2999,
        comparePrice: 4999,
        category: categories[0]._id,
        brand: 'SoundMax',
        stock: 50,
        seller: seller1._id,
        isApproved: true,
        isFeatured: true,
        tags: ['headphones', 'wireless', 'bluetooth', 'noise-cancellation'],
        specifications: [
          { key: 'Battery Life', value: '30 hours' },
          { key: 'Bluetooth', value: '5.0' },
          { key: 'Driver Size', value: '40mm' },
          { key: 'Weight', value: '250g' },
        ],
      },
      {
        name: 'Smart Watch Pro',
        description: 'Feature-rich smartwatch with heart rate monitoring, GPS tracking, water resistance up to 50m, and a vibrant AMOLED display. Compatible with both Android and iOS devices.',
        price: 5999,
        comparePrice: 8999,
        category: categories[0]._id,
        brand: 'TechFit',
        stock: 30,
        seller: seller1._id,
        isApproved: true,
        isFeatured: true,
        tags: ['smartwatch', 'fitness', 'gps', 'health'],
        specifications: [
          { key: 'Display', value: '1.4" AMOLED' },
          { key: 'Battery', value: '7 days' },
          { key: 'Water Resistance', value: '50m' },
          { key: 'Sensors', value: 'Heart rate, SpO2, GPS' },
        ],
      },
      {
        name: 'Laptop Stand Aluminum',
        description: 'Ergonomic aluminum laptop stand with adjustable height and angle. Compatible with laptops up to 17 inches. Improves airflow and reduces neck strain.',
        price: 1499,
        comparePrice: 2499,
        category: categories[0]._id,
        brand: 'ErgoDesk',
        stock: 100,
        seller: seller1._id,
        isApproved: true,
        tags: ['laptop', 'stand', 'ergonomic', 'aluminum'],
      },
      {
        name: 'Men\'s Casual Slim Fit Shirt',
        description: 'Classic slim-fit casual shirt made from premium cotton. Available in multiple colors. Perfect for both casual and semi-formal occasions.',
        price: 899,
        comparePrice: 1499,
        category: categories[1]._id,
        brand: 'UrbanStyle',
        stock: 200,
        seller: seller2._id,
        isApproved: true,
        isFeatured: true,
        tags: ['shirt', 'casual', 'men', 'cotton'],
        variants: [
          { name: 'Blue - S', color: 'Blue', size: 'S', stock: 30, sku: 'SHIRT-BL-S' },
          { name: 'Blue - M', color: 'Blue', size: 'M', stock: 50, sku: 'SHIRT-BL-M' },
          { name: 'Blue - L', color: 'Blue', size: 'L', stock: 40, sku: 'SHIRT-BL-L' },
          { name: 'White - M', color: 'White', size: 'M', stock: 40, sku: 'SHIRT-WH-M' },
          { name: 'White - L', color: 'White', size: 'L', stock: 40, sku: 'SHIRT-WH-L' },
        ],
      },
      {
        name: 'Women\'s Running Shoes',
        description: 'Lightweight running shoes with breathable mesh upper and responsive cushioning. Designed for comfort during long runs with excellent traction on various surfaces.',
        price: 2499,
        comparePrice: 3999,
        category: categories[4]._id,
        brand: 'RunFlex',
        stock: 80,
        seller: seller2._id,
        isApproved: true,
        tags: ['shoes', 'running', 'women', 'sports'],
        variants: [
          { name: 'Pink - 6', color: 'Pink', size: '6', stock: 15, sku: 'SHOE-PK-6' },
          { name: 'Pink - 7', color: 'Pink', size: '7', stock: 20, sku: 'SHOE-PK-7' },
          { name: 'Pink - 8', color: 'Pink', size: '8', stock: 15, sku: 'SHOE-PK-8' },
          { name: 'Black - 7', color: 'Black', size: '7', stock: 15, sku: 'SHOE-BK-7' },
          { name: 'Black - 8', color: 'Black', size: '8', stock: 15, sku: 'SHOE-BK-8' },
        ],
      },
      {
        name: 'Stainless Steel Water Bottle',
        description: 'Double-walled vacuum insulated stainless steel water bottle. Keeps drinks cold for 24 hours and hot for 12 hours. BPA-free and leak-proof design.',
        price: 599,
        comparePrice: 999,
        category: categories[2]._id,
        brand: 'HydroLife',
        stock: 150,
        seller: seller1._id,
        isApproved: true,
        tags: ['water-bottle', 'stainless-steel', 'insulated'],
      },
      {
        name: 'Yoga Mat Premium',
        description: 'Extra thick 6mm premium yoga mat with anti-slip texture. Eco-friendly material, lightweight and easy to carry with included strap.',
        price: 1299,
        comparePrice: 1999,
        category: categories[4]._id,
        brand: 'ZenFit',
        stock: 60,
        seller: seller2._id,
        isApproved: true,
        tags: ['yoga', 'mat', 'fitness', 'exercise'],
      },
      {
        name: 'Wireless Charging Pad',
        description: 'Fast wireless charging pad compatible with all Qi-enabled devices. Supports up to 15W fast charging with LED indicator and anti-slip surface.',
        price: 799,
        comparePrice: 1299,
        category: categories[0]._id,
        brand: 'ChargePro',
        stock: 120,
        seller: seller1._id,
        isApproved: true,
        tags: ['charger', 'wireless', 'qi', 'fast-charging'],
      },
      {
        name: 'Organic Green Tea Collection',
        description: 'Premium collection of 5 organic green tea varieties. Includes Matcha, Jasmine, Sencha, Chamomile, and Earl Grey. 100 tea bags total.',
        price: 449,
        comparePrice: 699,
        category: categories[5]._id,
        brand: 'TeaGarden',
        stock: 200,
        seller: seller2._id,
        isApproved: true,
        tags: ['tea', 'green-tea', 'organic', 'health'],
      },
      {
        name: 'Portable Bluetooth Speaker',
        description: 'Compact waterproof Bluetooth speaker with 360-degree sound. 12-hour battery life, IPX7 waterproof rating, and built-in microphone for hands-free calls.',
        price: 1999,
        comparePrice: 3499,
        category: categories[0]._id,
        brand: 'SoundMax',
        stock: 40,
        seller: seller1._id,
        isApproved: true,
        isFeatured: true,
        tags: ['speaker', 'bluetooth', 'portable', 'waterproof'],
      },
      {
        name: 'Cotton Bedsheet Set',
        description: 'Luxurious 300 thread count cotton bedsheet set. Includes 1 flat sheet, 1 fitted sheet, and 2 pillowcases. Breathable fabric for comfortable sleep.',
        price: 1799,
        comparePrice: 2999,
        category: categories[2]._id,
        brand: 'SleepWell',
        stock: 70,
        seller: seller2._id,
        isApproved: true,
        tags: ['bedsheet', 'cotton', 'home', 'bedroom'],
      },
      {
        name: 'USB-C Hub 7-in-1',
        description: 'Multi-port USB-C hub with 4K HDMI, 3 USB 3.0 ports, SD/TF card reader, and 100W PD charging. Compact aluminum design for MacBook and laptops.',
        price: 1899,
        comparePrice: 2999,
        category: categories[0]._id,
        brand: 'TechConnect',
        stock: 45,
        seller: seller1._id,
        isApproved: true,
        tags: ['usb-c', 'hub', 'laptop', 'accessories'],
      },
    ]);

    console.log('Products seeded...');
    console.log('\n--- Seed Data Summary ---');
    console.log('Admin: admin@ecom.com / admin123');
    console.log('Seller 1: seller@ecom.com / seller123');
    console.log('Seller 2: seller2@ecom.com / seller123');
    console.log('User: user@ecom.com / user123');
    console.log(`Categories: ${categories.length}`);
    console.log('Products: 12');
    console.log('-------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
