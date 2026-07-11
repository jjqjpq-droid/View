import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getMyProducts } from "@/app/actions/products"
import { AdminManager } from "@/components/admin-manager"

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const products = await getMyProducts()

  return (
    <main className="min-h-dvh bg-background">
      <AdminManager initialProducts={products} userName={session.user.name || session.user.email} />
    </main>
  )
}
