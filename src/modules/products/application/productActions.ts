'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function getProducts(branchId?: string) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  let query = supabase
    .from('products')
    .select(`
      *,
      categories (
        id,
        name
      ),
      branches (
        id,
        name
      )
    `)
  
  if (branchId) {
    query = query.eq('branch_id', branchId)
  }

  const { data, error } = await query.order('created_at', { ascending: false })
    
  if (error) throw new Error(error.message)
  return data || []
}

export async function addProduct(formData: FormData) {
  const name = formData.get('name') as string
  const price = parseFloat(formData.get('price') as string)
  const stock = parseInt(formData.get('stock') as string, 10)
  const barcode = formData.get('barcode') as string
  const category_id = formData.get('category_id') as string

  const branch_id = formData.get('branch_id') as string

  if (!name || isNaN(price) || isNaN(stock)) return

  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { error } = await supabase.from('products').insert({
    name,
    price,
    stock,
    barcode: barcode || null,
    category_id: category_id || null,
    branch_id: branch_id || null
  })
  
  if (error) console.error("Error creating product", error)
  revalidatePath('/products')
}

export async function deleteProduct(id: string) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) console.error("Error deleting product", error)
  revalidatePath('/products')
}

export async function updateProductStock(id: string, newStock: number) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
    db: { schema: 'pos' }
  })
  
  const { error } = await supabase.from('products').update({ stock: newStock }).eq('id', id)
  if (error) console.error("Error updating stock", error)
  
  revalidatePath('/products')
  revalidatePath('/pos') // Also update POS
}
