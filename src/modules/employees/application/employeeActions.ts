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

export async function getEmployees() {
  const supabase = await getSupabase()
  
  // We fetch from pos.users table which tracks active pos accounts and their roles
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('email', { ascending: true })
    
  if (error) throw new Error(error.message)
  return data || []
}

export async function updateEmployeeRole(id: string, newRole: 'admin' | 'cashier') {
  const supabase = await getSupabase()
  
  // Extra security: check if current user is admin before allowing role change
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Not authenticated')
  
  const { data: currentUser } = await supabase
    .from('users')
    .select('role')
    .eq('id', userData.user.id)
    .single()
    
  if (currentUser?.role !== 'admin') {
    throw new Error('Unauthorized: Only admins can change roles')
  }
  
  // Prevent removing last admin
  if (newRole === 'cashier') {
    const { count } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'admin')
    if (count === 1) {
      const { data: targetUser } = await supabase.from('users').select('role').eq('id', id).single()
      if (targetUser?.role === 'admin') {
        throw new Error('Cannot downgrade the last admin account.')
      }
    }
  }

  const { error } = await supabase
    .from('users')
    .update({ role: newRole })
    .eq('id', id)
    
  if (error) throw new Error(error.message)
}

export async function deleteEmployee(id: string) {
  const supabase = await getSupabase()
  
  // Extra security check
  const { data: userData } = await supabase.auth.getUser()
  if (userData?.user?.id === id) throw new Error('You cannot delete your own account.')
  
  const { data: currentUser } = await supabase.from('users').select('role').eq('id', userData?.user?.id).single()
  if (currentUser?.role !== 'admin') throw new Error('Unauthorized')

  // This removes them from POS access, but doesn't delete their Auth account
  const { error } = await supabase.from('users').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
