import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export default async function EnseignantPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/auth/login")
  if ((session.user as any).role === "ADMIN") redirect("/admin")
  redirect("/teacher")
}
