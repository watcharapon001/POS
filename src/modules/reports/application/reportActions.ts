'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function getDashboardMetrics() {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  // Get all orders for simplicity (MVP)
  const { data: orders } = await supabase.from('orders').select('*')
  
  // Get all order items with product joins
  const { data: orderItems } = await supabase.from('order_items').select(`
    *,
    products (name)
  `)

  if (!orders || !orderItems) return { revenue: 0, orderCount: 0, aov: 0, topProducts: [] }

  const totalRevenue = orders.reduce((sum: number, o: any) => sum + Number(o.total_amount), 0)
  const orderCount = orders.length
  const aov = orderCount > 0 ? totalRevenue / orderCount : 0

  // Top products
  const productSales: Record<string, {name: string, qty: number, rev: number}> = {}
  orderItems.forEach((item: any) => {
    if (!productSales[item.product_id]) {
      productSales[item.product_id] = { name: item.products?.name || 'Unknown', qty: 0, rev: 0 }
    }
    productSales[item.product_id].qty += item.quantity
    productSales[item.product_id].rev += Number(item.price) * item.quantity
  })

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5)

  return { revenue: totalRevenue, orderCount, aov, topProducts }
}
