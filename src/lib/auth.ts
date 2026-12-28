import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { createHash } from "node:crypto"
import { prisma } from "./prisma"
import { sendGmail } from "./gmail"
import { logActivity } from "./activity"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        deviceId: { label: "Device ID", type: "text" }
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null
        const email = credentials.email.trim().toLowerCase()
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user || !user.password) return null

        // Protection anti-force brute pour les comptes enseignants :
        // 5 mots de passe incorrects déclenchent un blocage de 15 minutes.
        const isTeacher = user.role === "TEACHER"
        if (isTeacher) {
          const lockRecord = await prisma.adminUnlockAttempt.findUnique({
            where: { userId: user.id }
          })
          if (lockRecord?.lockedUntil && lockRecord.lockedUntil > new Date()) {
            throw new Error("TEACHER_LOGIN_LOCKED")
          }
          if (lockRecord?.lockedUntil && lockRecord.lockedUntil <= new Date()) {
            await prisma.adminUnlockAttempt.deleteMany({ where: { userId: user.id } })
          }
        }

        const passwordIsValid = await bcrypt.compare(credentials.password, user.password)
        if (!passwordIsValid) {
          if (isTeacher) {
            const attempt = await prisma.adminUnlockAttempt.upsert({
              where: { userId: user.id },
              create: { userId: user.id, failedAttempts: 1 },
              update: { failedAttempts: { increment: 1 } }
            })
            if (attempt.failedAttempts >= 5) {
              await prisma.adminUnlockAttempt.update({
                where: { userId: user.id },
                data: { lockedUntil: new Date(Date.now() + 15 * 60 * 1000) }
              })
              throw new Error("TEACHER_LOGIN_LOCKED")
            }
          }
          return null
        }
        if (isTeacher) {
          await prisma.adminUnlockAttempt.deleteMany({ where: { userId: user.id } })
        }
        if (!user.emailVerified) throw new Error("EMAIL_NOT_VERIFIED")
        // Le statut n'est communiqué qu'après vérification du mot de passe.
        if (user.role === "TEACHER" && user.status === "SUSPENDED") throw new Error("ACCOUNT_SUSPENDED")
        if (user.role === "TEACHER" && user.status === "BANNED") throw new Error("ACCOUNT_BANNED")
        if (user.status !== "ACTIVE") return null

        const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
        const isConfiguredAdmin = Boolean(configuredAdminEmail) && email === configuredAdminEmail
        const role = isConfiguredAdmin ? "ADMIN" : user.role

        const ua = req.headers?.["user-agent"] || "Navigateur inconnu"
        const deviceId = typeof credentials.deviceId === "string" && /^[a-f0-9-]{32,64}$/i.test(credentials.deviceId) ? credentials.deviceId : ua
        const deviceHash = createHash("sha256").update(user.id + ":" + deviceId).digest("hex")
        const label = ua.slice(0, 180)
        const knownDevice = await prisma.loginDevice.findUnique({
          where: { userId_deviceHash: { userId: user.id, deviceHash } }
        })
        await prisma.loginDevice.upsert({
          where: { userId_deviceHash: { userId: user.id, deviceHash } },
          create: { userId: user.id, deviceHash, label, lastSeenAt: new Date() },
          update: { label, lastSeenAt: new Date(), revokedAt: null }
        })
        if (!knownDevice || knownDevice.revokedAt) {
          try {
            await sendGmail(
              user.email,
              "Nouvelle connexion à votre compte Online Quiz",
              `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111"><h2>Nouvelle connexion détectée</h2><p>Une connexion à votre compte Online Quiz vient d'être effectuée depuis un appareil ou navigateur qui n'avait pas encore été reconnu.</p><p><b>Appareil / navigateur :</b> ${label.replace(/[<>&"]/g, "")}</p><p>Si vous ne reconnaissez pas cette activité, changez immédiatement votre mot de passe et contactez l'administrateur.</p></div>`
            )
          } catch (error) {
            console.error("New-device notification failed:", error)
          }
        }
        await logActivity(user.id, "LOGIN", knownDevice ? "Connexion depuis un appareil reconnu" : "Nouvel appareil ou navigateur")
        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.name}`,
          role,
          authVersion: user.authVersion,
        } as any
      }
    })
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/auth/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
        token.authVersion = (user as any).authVersion
      } else if (token.id) {
        const current = await prisma.user.findUnique({
          where: { id: String(token.id) },
          select: { status: true, authVersion: true }
        })
        if (!current || current.status !== "ACTIVE" || current.authVersion !== token.authVersion) {
          token.role = "REVOKED"
          token.email = undefined
          token.name = undefined
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role as any
        (session.user as any).id = token.id
      }
      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
}
