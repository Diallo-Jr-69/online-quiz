import "server-only";
import tls from "node:tls";
import { createInterface } from "node:readline";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export async function sendGmail(to: string, subject: string, html: string) {
  const user = required("SMTP_USER");
  const password = required("SMTP_APP_PASSWORD").replace(/\s/g, "");
  const from = process.env.SMTP_FROM || user;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  if (port !== 465) throw new Error("This Gmail SMTP transport expects port 465 with TLS.");

  const socket = tls.connect({ host, port, servername: host });
  socket.setEncoding("utf8");
  socket.setTimeout(15000, () => socket.destroy(new Error("SMTP timeout")));
  const lines = createInterface({ input: socket });
  const iterator = lines[Symbol.asyncIterator]();
  let stage = "connexion";

  async function response() {
    let result = "";
    while (true) {
      const next = await iterator.next();
      if (next.done) throw new Error(`Gmail SMTP connection closed during ${stage}.`);
      result += next.value + "\n";
      if (/^\d{3} /.test(next.value)) break;
      if (!/^\d{3}-/.test(next.value)) throw new Error(`Unexpected Gmail SMTP response during ${stage}.`);
    }
    if (!/^2\d\d|^3\d\d/m.test(result)) {
      const code = result.match(/^(\d{3})/m)?.[1] || "unknown";
      throw new Error(`Gmail SMTP rejected ${stage} (SMTP ${code}).`);
    }
    return result;
  }
  async function command(value: string, label: string) {
    stage = label;
    socket.write(value + "\r\n");
    return response();
  }

  try {
    await new Promise<void>((resolve, reject) => {
      socket.once("secureConnect", resolve);
      socket.once("error", reject);
    });
    stage = "salutation serveur";
    await response();
    await command("EHLO online-quiz.vercel.app", "identification du serveur");
    await command("AUTH LOGIN", "authentification Gmail");
    await command(Buffer.from(user).toString("base64"), "identifiant Gmail");
    await command(Buffer.from(password).toString("base64"), "mot de passe d'application Gmail");
    await command(`MAIL FROM:<${from.match(/<([^>]+)>/)?.[1] || from}>`, "adresse expéditeur");
    await command(`RCPT TO:<${to}>`, "adresse destinataire");
    await command("DATA", "préparation du message");

    const cleanSubject = subject.replace(/[\r\n]/g, " ");
    const boundary = "onlinequiz_" + Math.random().toString(36).slice(2);
    const message = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${cleanSubject}`,
      "MIME-Version: 1.0",
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(html, "utf8").toString("base64").replace(/.{1,76}/g, "$&\r\n"),
      `--${boundary}--`,
      ".",
    ].join("\r\n");
    stage = "transmission du message";
    socket.write(message + "\r\n");
    await response();
    await command("QUIT", "fermeture de la connexion");
  } finally {
    lines.close();
    socket.end();
  }
}
