'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createOrder(totalAmount: number, paymentMethod: string, items: {product_id: string, quantity: number, price: number}[], branchId: string, discountId?: string, discountAmount?: number, customerId?: string, shiftId?: string) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) throw new Error('Not authenticated')
  
  const pointsEarned = Math.floor(totalAmount)

  // Create order
  const { data: order, error: orderError } = await supabase.from('orders').insert({
    user_id: userData.user.id,
    total_amount: totalAmount,
    payment_method: paymentMethod,
    status: 'paid',
    branch_id: branchId,
    discount_id: discountId || null,
    discount_amount: discountAmount || 0,
    customer_id: customerId || null,
    points_earned: pointsEarned,
    shift_id: shiftId || null
  }).select().single()

  if (orderError || !order) throw new Error(orderError?.message || 'Failed to create order')

  // Update customer points
  if (customerId) {
    const { data: customer } = await supabase.from('customers').select('points').eq('id', customerId).single()
    if (customer) {
      await supabase.from('customers').update({ points: customer.points + pointsEarned }).eq('id', customerId)
    }
  }
  
  if (orderError || !order) throw new Error((orderError as any)?.message || 'Failed to create order')
  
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
