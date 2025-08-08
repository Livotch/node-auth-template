import { Resend } from "resend";
import config from "../config";

export const resendClient: Resend = new Resend(config.email.resend.apiKey());
