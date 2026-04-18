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

export async function getBranches() {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('branches').select('*').order('name')
  if (error) throw new Error(error.message)
  return data || []
}

export async function addBranch(formData: FormData) {
  const supabase = await getSupabase()
  const name = formData.get('name') as string
  const location = formData.get('location') as string

  if (!name) throw new Error('Branch name is required')

  const { error } = await supabase.from('branches').insert([{ name, location }])
  if (error) throw new Error(error.message)
}

export async function updateBranch(id: string, formData: FormData) {
  const supabase = await getSupabase()
  const name = formData.get('name') as string
  const location = formData.get('location') as string

  if (!name) throw new Error('Branch name is required')

  const { error } = await supabase.from('branches').update({ name, location }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteBranch(id: string) {
  const supabase = await getSupabase()
  
  // Basic protection to prevent deleting the default/main branch if it's the only one 
  // or has active users/shifts. RLS or foreign key constraints should handle the rest.
  const { error } = await supabase.from('branches').delete().eq('id', id)
  if (error) {
    if (error.code === '23503') { // Foreign key violation
      throw new Error('Cannot delete branch because it contains active users, shifts, or orders.')
    }
    throw new Error(error.message)
  }
}
