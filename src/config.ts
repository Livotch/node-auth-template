/* eslint-disable @typescript-eslint/no-non-null-assertion */
export default {
    server: {
        baseUrl: () => process.env.BASE_URL ?? 'localhost:3000',
        dev: () => process.env.ENVIRONMENT_NAME === 'production' ? false : true,
    },
    email: {
        resend: {
          apiKey: () => process.env.RESEND_API_KEY ?? '',
          fromEmail: () => process.env.RESEND_SENDER_EMAIL ?? '',
        }
    }
};
