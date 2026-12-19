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

  async function response() {
    let result = "";
    while (true) {
      const next = await iterator.next();
      if (next.done) throw new Error("Gmail SMTP connection closed.");
      result += next.value + "\n";
      if (/^\d{3} /.test(next.value)) break;
      if (!/^\d{3}-/.test(next.value)) throw new Error("Unexpected Gmail SMTP response.");
    }
    if (!/^2\d\d|^3\d\d/m.test(result)) throw new Error("Gmail SMTP rejected a command.");
    return result;
  }
  async function command(value: string) {
    socket.write(value + "\r\n");
    return response();
  }

  try {
    await new Promise<void>((resolve, reject) => {
      socket.once("secureConnect", resolve);
      socket.once("error", reject);
    });
    await response();
    await command("EHLO online-quiz.vercel.app");
    await command("AUTH LOGIN");
    await command(Buffer.from(user).toString("base64"));
    await command(Buffer.from(password).toString("base64"));
    await command(`MAIL FROM:<${from.match(/<([^>]+)>/)?.[1] || from}>`);
    await command(`RCPT TO:<${to}>`);
    await command("DATA");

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
    socket.write(message + "\r\n");
    await response();
    await command("QUIT");
  } finally {
    lines.close();
    socket.end();
  }
}
