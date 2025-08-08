import nodemailer, { Transporter } from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";


let transporter: Transporter | undefined = undefined;
export const emailTransporter = (): Transporter => {
    if (transporter) return transporter;

    console.log('initializing email transporter');

    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      secure: true,
      secureConnection: false,
      tls: {
        ciphers: "SSLv3",
      },
      requireTLS: true,
      port: 465,
      debug: true,
      connectionTimeout: 10000,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    } as SMTPTransport.Options);

    return transporter;
};

export async function sendEmailNodeMailer(email: string, subject: string, payload: any) {
  try {
    // create reusable transporter object using the default SMTP transport
    const transporter = emailTransporter();

    const options = () => {
      return {
        from: process.env.FROM_EMAIL,
        to: email,
        subject: subject,
        html: `<html>
          <head>
              <style>
    
              </style>
          </head>
         <body>
            <p>Bonjour ${email/* payload.name */},</p>
            <p>Une demande de réinitialisation de mot de passe a été effectué pour votre adresse email sur <b>Prothelib.com</b></p>
            <p>Si vous êtes à l'origine de cette demande, vous pouvez cliquer sur le lien ci-dessous pour réinitialiser votre mot de passe.</p>

            <a href="https://${payload.link}">Réinitialisez votre mot de passe</a>
          </body>
        </html>`,
      };
    };

    await new Promise((rsv, rjt) => {

      transporter.sendMail(options(), (error: any, info: any) => {
        if (error) {

          return rjt(error);
        } else {
          console.log('sucess email: ', info);
          return rsv({
            sucess: true,
          })

        }
      });
    });

  } catch (error) {
    console.log('catch block email: ', error);
    return error;
  }
}
