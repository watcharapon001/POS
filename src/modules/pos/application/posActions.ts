'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createOrder(totalAmount: number, paymentMethod: string, items: {product_id: string, quantity: number, price: number}[]) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) throw new Error('Not authenticated')
  
  // Create order
  const { data: order, error: orderError } = await supabase.from('orders').insert({
    user_id: userData.user.id,
    total_amount: totalAmount,
    payment_method: paymentMethod,
    status: 'paid'
  }).select().single()
  
  if (orderError || !order) throw new Error(orderError?.message || 'Failed to create order')
  
  // Create order items
  const orderItemsData = items.map(item => ({
    order_id: order.id,
    product_id: item.product_id,
    quantity: item.quantity,
    price: item.price
  }))
  
  const { error: itemsError } = await supabase.from('order_items').insert(orderItemsData)
  if (itemsError) throw new Error(itemsError.message)
    
  // Update stock
  for (const item of items) {
    const { data: product } = await supabase.from('products').select('stock').eq('id', item.product_id).single()
    if (product) {
      await supabase.from('products').update({ stock: Math.max(0, product.stock - item.quantity) }).eq('id', item.product_id)
    }
  }

  return { success: true, orderId: order.id }
}
