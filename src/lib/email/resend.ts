import { Resend } from "resend";
import { env, getAppBaseUrl } from "@/lib/env";

export type SendDeliveryEmailInput = {
  to: string;
  productName: string;
  token: string;
};

export async function sendDeliveryEmail(input: SendDeliveryEmailInput) {
  if (!env.RESEND_API_KEY || !env.FILEPASS_FROM_EMAIL) {
    return {
      status: "skipped" as const,
      reason: "resend_not_configured"
    };
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const deliveryUrl = `${getAppBaseUrl()}/d/${input.token}`;
  const result = await resend.emails.send({
    from: env.FILEPASS_FROM_EMAIL,
    to: input.to,
    subject: `Your ${input.productName} download is ready`,
    text: `Your download is ready: ${deliveryUrl}`
  });

  return {
    status: "sent" as const,
    id: result.data?.id
  };
}
