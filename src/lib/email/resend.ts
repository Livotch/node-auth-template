import { resendClient } from "../../common/resend-client";
import config from "../../config";
import * as fs from 'fs';
import { prisma } from "../../common/prisma-client";


export async function sendEmail(email: string, subject: string, payload: any) {
  try {

    const user = await prisma.user.findUnique({
      where: { email: email }
    })

    let html = fs.readFileSync(`./src/lib/email/templates/password-reset.${user?.locale ?? 'en'}.html`, 'utf-8');

    html = html.replaceAll('{{email}}', email)
    html = html.replaceAll('{{payloadLink}}', payload.link)
    // TODO: {{replaceWithCompanyName}}

    const { data, error } = await resendClient.emails.send({
      from: config.email.resend.fromEmail(),
      to: [email],
      subject: subject,
      html: html,
    });

    if (error) {
      console.error({ error });
      return false;
    }

    console.log({ data });
    return true;
  } catch (e) {
    console.error({ e });
    return false;
  }
}

