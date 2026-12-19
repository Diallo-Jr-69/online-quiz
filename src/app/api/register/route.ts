import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const schema = z.object({
  name: z.string().min(1),
  firstName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(6),
  phoneCountry: z.string(),
  password: z.string().min(6),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    })

    if (existing) {
      return NextResponse.json(
        { error: "Cet email est déjà utilisé" },
        { status: 400 }
      )
    }

    const hashed = await bcrypt.hash(data.password, 12)

    await prisma.user.create({
      data: {
        name: data.name,
        firstName: data.firstName,
        email: data.email,
        phone: data.phone,
        phoneCountry: data.phoneCountry,
        password: hashed,
        role: "TEACHER",
      },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 })
    }
    console.error(err)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
