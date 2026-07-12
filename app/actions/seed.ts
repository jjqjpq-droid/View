'use server'

import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'

const SAMPLE_PRODUCTS = [
  {
    userId: 'demo_admin_shubh',
    name: 'Vintage Levi 501 Denim',
    description: 'Classic 90s Levi 501s in medium wash. Perfect condition, worn maybe 5 times. The holy grail of thrift denim.',
    category: 'Jeans',
    size: '32',
    condition: 'Excellent',
    price: 45,
    imageUrl: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=700&fit=crop',
  },
  {
    userId: 'demo_admin_shubh',
    name: 'Oversized Wool Cardigan',
    description: 'Cozy beige wool cardigan perfect for layering. Vintage 80s piece, incredibly soft and warm.',
    category: 'Tops',
    size: 'L',
    condition: 'Good',
    price: 32,
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16ebc5?w=500&h=700&fit=crop',
  },
  {
    userId: 'demo_admin_shubh',
    name: 'Baggy Cargo Pants',
    description: 'Khaki cargo pants with tons of pockets. Y2K vibes, perfect condition. Multiple compartments for all your fits.',
    category: 'Pants',
    size: '30',
    condition: 'Excellent',
    price: 28,
    imageUrl: 'https://images.unsplash.com/photo-1542289552-c6e7e44c9f73?w=500&h=700&fit=crop',
  },
  {
    userId: 'demo_admin_shubh',
    name: 'Champion Windbreaker',
    description: 'Retro 90s Champion windbreaker in navy and white. Nylon shell, incredibly stylish and functional.',
    category: 'Jackets',
    size: 'M',
    condition: 'Very Good',
    price: 38,
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16ebc5?w=500&h=700&fit=crop',
  },
  {
    userId: 'demo_admin_shubh',
    name: 'Vintage Band Tee - Nirvana',
    description: 'Original 90s Nirvana tour tee. Minor fading which adds to the charm. Rare and collectible piece.',
    category: 'Shirts',
    size: 'M',
    condition: 'Good',
    price: 55,
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=700&fit=crop',
  },
  {
    userId: 'demo_admin_shubh',
    name: 'Camel Wool Coat',
    description: 'Sophisticated camel-colored wool coat, timeless piece. Worn twice, excellent condition. Warm and elegant.',
    category: 'Jackets',
    size: 'S',
    condition: 'Excellent',
    price: 72,
    imageUrl: 'https://images.unsplash.com/photo-1539533057876-b231e007466d?w=500&h=700&fit=crop',
  },
  {
    userId: 'demo_admin_shubh',
    name: 'Linen Button-Up Shirt',
    description: 'Cream-colored vintage linen shirt. Perfect for summer, lightweight and breathable. Zero wrinkles.',
    category: 'Shirts',
    size: 'M',
    condition: 'Excellent',
    price: 24,
    imageUrl: 'https://images.unsplash.com/photo-1598070069355-8c7370b44e66?w=500&h=700&fit=crop',
  },
  {
    userId: 'demo_admin_shubh',
    name: 'Black Mini Skirt',
    description: 'Sleek black mini skirt with pleats. 90s inspired, perfect for dressing up or down. All-season essential.',
    category: 'Bottoms',
    size: 'XS',
    condition: 'Very Good',
    price: 20,
    imageUrl: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=500&h=700&fit=crop',
  },
]

export async function seedProducts() {
  try {
    // Check if products already exist
    const existing = await db.query.products.findMany({
      where: (t) => t.userId.equals('demo_admin_shubh'),
    })
    
    if (existing.length > 0) {
      return { success: false, message: 'Products already seeded' }
    }

    // Insert all sample products
    await db.insert(products).values(SAMPLE_PRODUCTS)
    
    return { success: true, message: `Seeded ${SAMPLE_PRODUCTS.length} products` }
  } catch (error) {
    console.error('Seed error:', error)
    return { success: false, message: 'Failed to seed products' }
  }
}
