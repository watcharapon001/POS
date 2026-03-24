import { getProducts } from '@/modules/products/application/productActions'
import { getCategories } from '@/modules/categories/application/categoryActions'
import PosTerminal from '@/modules/pos/presentation/PosTerminal'
import { logout } from '@/modules/auth/application/authActions'

export default async function PosPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories()
  ])

  return <PosTerminal products={products} categories={categories} logoutAction={logout} />
}
