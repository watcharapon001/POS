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

export async function getDiscounts() {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('discounts').select('*').order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data || []
}

export async function addDiscount(formData: FormData) {
  const supabase = await getSupabase()
  const name = formData.get('name') as string
  const code = formData.get('code') as string || null
  const type = formData.get('type') as string
  const value = Number(formData.get('value'))

  if (!name || !type || value <= 0) throw new Error('Valid name, type, and value are required')

  const { error } = await supabase.from('discounts').insert([{ name, code, type, value, active: true }])
  if (error) {
    if (error.code === '23505') throw new Error('A discount with this code already exists.')
    throw new Error(error.message)
  }
}

export async function toggleDiscountActive(id: string, currentStatus: boolean) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('discounts').update({ active: !currentStatus }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteDiscount(id: string) {
  const supabase = await getSupabase()
  
  // Notice: Orders table has discount_id REFERENCES pos.discounts(id) ON DELETE SET NULL
  // Means we can safely delete without breaking old orders
  const { error } = await supabase.from('discounts').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
