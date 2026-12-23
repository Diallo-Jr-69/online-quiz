import { NextResponse } from "next/server";

// Endpoint historique retiré : le statut d'un compte ne doit jamais être
// divulgué à partir de la seule adresse e-mail. La vérification est effectuée
// dans le fournisseur d'authentification après validation du mot de passe.
export async function POST() {
  return NextResponse.json({ status: "UNKNOWN" }, { status: 410 });
}
