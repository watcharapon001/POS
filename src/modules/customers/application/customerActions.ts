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

export async function getCustomers() {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data || []
}

export async function addCustomer(formData: FormData) {
  const supabase = await getSupabase()
  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const points = formData.get('points') ? Number(formData.get('points')) : 0

  if (!name || !phone) throw new Error('Customer name and phone are required')

  const { error } = await supabase.from('customers').insert([{ name, phone, points }])
  if (error) {
    if (error.code === '23505') throw new Error('A customer with this phone number already exists.')
    throw new Error(error.message)
  }
}

export async function updateCustomer(id: string, formData: FormData) {
  const supabase = await getSupabase()
  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const points = formData.get('points') ? Number(formData.get('points')) : 0

  if (!name || !phone) throw new Error('Customer name and phone are required')

  const { error } = await supabase.from('customers').update({ name, phone, points }).eq('id', id)
  if (error) {
    if (error.code === '23505') throw new Error('A customer with this phone number already exists.')
    throw new Error(error.message)
  }
}

export async function deleteCustomer(id: string) {
  const supabase = await getSupabase()
  
  // Notice: Orders table has customer_id REFERENCES pos.customers(id) ON DELETE SET NULL
  // This means we can delete customers safely without breaking orders, they will just show as 'Walk-in'
  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function findCustomerByPhone(phone: string) {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('customers').select('*').eq('phone', phone).single()
  if (error) {
    if (error.code === 'PGRST116') return null // Not found
    throw new Error(error.message)
  }
  return data
}
