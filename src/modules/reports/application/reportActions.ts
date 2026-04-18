'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

function getSupabase() {
  return cookies().then(cookieStore => 
    createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
      db: { schema: 'pos' }
    })
  )
}

export async function getDashboardMetrics(branchId?: string) {
  const supabase = await getSupabase()
  
  // Get orders filtered by branch
  let orderQuery = supabase.from('orders').select('*')
  if (branchId) {
    orderQuery = orderQuery.eq('branch_id', branchId)
  }
  const { data: orders } = await orderQuery
  
  // Get all order items with product joins
  let itemsQuery = supabase.from('order_items').select(`
    *,
    products (name, branch_id)
  `)
  
  if (branchId) {
    itemsQuery = itemsQuery.eq('products.branch_id', branchId)
  }
  
  const { data: orderItems } = await itemsQuery

  if (!orders || !orderItems) return { revenue: 0, orderCount: 0, aov: 0, topProducts: [], paymentBreakdown: [], discountTotal: 0 }

  const totalRevenue = orders.reduce((sum: number, o: any) => sum + Number(o.total_amount), 0)
  const orderCount = orders.length
  const aov = orderCount > 0 ? totalRevenue / orderCount : 0
  const discountTotal = orders.reduce((sum: number, o: any) => sum + Number(o.discount_amount || 0), 0)

  // Payment method breakdown
  const paymentMap: Record<string, { count: number, amount: number }> = {}
  orders.forEach((o: any) => {
    const method = o.payment_method || 'unknown'
    if (!paymentMap[method]) paymentMap[method] = { count: 0, amount: 0 }
    paymentMap[method].count++
    paymentMap[method].amount += Number(o.total_amount)
  })
  const paymentBreakdown = Object.entries(paymentMap).map(([method, data]) => ({
    method, ...data
  }))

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

  return { revenue: totalRevenue, orderCount, aov, topProducts, paymentBreakdown, discountTotal }
}

export async function getShiftHistory(branchId?: string) {
  const supabase = await getSupabase()

  let query = supabase.from('shifts').select('*, branches(name)').order('start_time', { ascending: false }).limit(20)
  if (branchId) {
    query = query.eq('branch_id', branchId)
  }
  const { data } = await query
  return data || []
}

export async function getRecentOrders(branchId?: string, limit: number = 10) {
  const supabase = await getSupabase()

  let query = supabase.from('orders').select('*, branches(name), customers(name, phone)').order('created_at', { ascending: false }).limit(limit)
  if (branchId) {
    query = query.eq('branch_id', branchId)
  }
  const { data } = await query
  return data || []
}
