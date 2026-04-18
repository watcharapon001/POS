'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function getActiveShift() {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) return null

  const { data, error } = await supabase
    .from('shifts')
    .select('*')
    .eq('user_id', userData.user.id)
    .eq('status', 'open')
    .single()
    
  if (error && error.code !== 'PGRST116') throw new Error(error.message)
  return data || null
}

export async function openShift(branchId: string, openingCash: number) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Not authenticated')

  // ENSURE user exists in pos.users (Sync auth.users -> pos.users)
  const { data: posUser } = await supabase
    .from('users')
    .select('id')
    .eq('id', userData.user.id)
    .single()

  if (!posUser) {
    const { count } = await supabase.from('users').select('*', { count: 'exact', head: true })
    const assignedRole = count === 0 ? 'admin' : 'cashier'
    
    await supabase.from('users').insert({
      id: userData.user.id,
      email: userData.user.email!,
      role: assignedRole
    })
  }

  const { data, error } = await supabase
    .from('shifts')
    .insert({
      user_id: userData.user.id,
      branch_id: branchId,
      opening_cash: openingCash,
      status: 'open'
    })
    .select()
    .single()
    
  if (error) throw new Error(error.message)
  return data
}

export async function closeShift(shiftId: string, actualClosingCash: number) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })

  // Calculate expected closing cash (opening + total cash sales)
  const { data: sales } = await supabase
    .from('orders')
    .select('total_amount')
    .eq('shift_id', shiftId)
    .eq('payment_method', 'cash')

  const totalCashSales = sales ? sales.reduce((sum, s) => sum + Number(s.total_amount), 0) : 0
  
  const { data: shift } = await supabase.from('shifts').select('opening_cash').eq('id', shiftId).single()
  const expectedClosingCash = (shift?.opening_cash || 0) + totalCashSales

  const { data, error } = await supabase
    .from('shifts')
    .update({
      end_time: new Date().toISOString(),
      closing_cash: expectedClosingCash,
      actual_closing_cash: actualClosingCash,
      status: 'closed'
    })
    .eq('id', shiftId)
    .select()
    .single()
    
  if (error) throw new Error(error.message)
  return data
}

export async function getAllShifts() {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { data, error } = await supabase
    .from('shifts')
    .select(`
      *,
      users(email),
      branches(name)
    `)
    .order('start_time', { ascending: false })
    
  if (error) throw new Error(error.message)
  return data || []
}
