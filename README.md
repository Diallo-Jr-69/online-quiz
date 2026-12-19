# Online Quiz — Plateforme d'évaluation en ligne

Plateforme complète pour créer et passer des évaluations chronométrées sécurisées.

## Fonctionnalités

- Compte enseignant (inscription / connexion)
- Création d'évaluations (QCM, choix unique, questions ouvertes)
- Questions aléatoires par étudiant
- Lien unique par évaluation
- Chronomètre par question + passage automatique
- Fingerprint appareil (empêche de repasser la même évaluation)
- Correction automatique des QCM
- Correction manuelle des questions ouvertes
- Téléchargement de la fiche en PDF par l'étudiant
- Tableau de bord enseignant avec liste des participants et notes

## Déploiement Vercel (dernière étape)

1. Va sur https://vercel.com/dashboard
2. Ouvre le projet **online-quiz**
3. Onglet **Storage** → **Create Database** → **Postgres** (gratuit)
4. Vercel ajoute automatiquement `DATABASE_URL`
5. Dans **Settings → Environment Variables**, ajoute :
   - `NEXTAUTH_SECRET` = `online-quiz-secret-production-2026-xai-secure`
   - `NEXTAUTH_URL` = `https://online-quiz.vercel.app`
6. Redéploie (Deployments → Redeploy)

Le site sera disponible sur : **https://online-quiz.vercel.app**

## Stack

- Next.js 15 (App Router)
- Prisma + PostgreSQL
- NextAuth (credentials)
- Tailwind CSS
- FingerprintJS
- jsPDF
