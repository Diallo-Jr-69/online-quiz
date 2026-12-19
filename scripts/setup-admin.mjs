import { createHash, pbkdf2Sync, randomBytes } from "node:crypto";
import { stdin, stdout } from "node:process";

const iterations = 310_000;
const salt = randomBytes(32);
const cookieSecret = randomBytes(48).toString("base64url");

function hiddenPrompt(label) {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
      reject(new Error("Lance ce script dans un vrai terminal interactif."));
      return;
    }

    stdout.write(label);
    let value = "";
    const onData = (chunk) => {
      for (const char of chunk.toString("utf8")) {
        if (char === "\\u0003") {
          cleanup();
          reject(new Error("Opération annulée."));
          return;
        }
        if (char === "\\r" || char === "\\n") {
          cleanup();
          stdout.write("\\n");
          resolve(value);
          return;
        }
        if (char === "\\u007f" || char === "\\b") {
          value = value.slice(0, -1);
        } else if (char >= " " && char !== "\\u007f") {
          value += char;
        }
      }
    };
    const cleanup = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
    };
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

try {
  const password = await hiddenPrompt("Choisis le mot de passe administrateur (12 caractères minimum) : ");
  if (password.length < 12) {
    throw new Error("Le mot de passe doit contenir au moins 12 caractères.");
  }
  const confirmation = await hiddenPrompt("Confirme le mot de passe : ");
  if (password !== confirmation) {
    throw new Error("Les deux mots de passe ne correspondent pas.");
  }

  const derived = pbkdf2Sync(password, salt, iterations, 32, "sha256");
  const passwordHash = `pbkdf2$${iterations}$${salt.toString("hex")}$${derived.toString("hex")}`;

  stdout.write("\\nAjoute ces deux variables dans Vercel > Project Settings > Environment Variables.\\n");
  stdout.write("ADMIN_PANEL_PASSWORD_HASH=" + passwordHash + "\\n");
  stdout.write("ADMIN_PANEL_COOKIE_SECRET=" + cookieSecret + "\\n");
  stdout.write("\\nCoche Production (et Preview si nécessaire), sauvegarde, puis redéploie.\\n");
  stdout.write("Ne partage pas ces valeurs et ne les ajoute jamais au dépôt Git.\\n");
} catch (error) {
  console.error("\\nErreur : " + error.message);
  process.exitCode = 1;
}
