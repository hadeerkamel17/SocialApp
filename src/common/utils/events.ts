import { EventEmitter } from "node:events";
import sendEmail, { type SendEmailOptions } from "../service/sendEmail";

export const emailEvent = new EventEmitter();

emailEvent.on("sendEmail", async (data: SendEmailOptions) => {
  try {
    await sendEmail(data);
  } catch (error) {
    console.log("failed to send email", error);
  }
});
