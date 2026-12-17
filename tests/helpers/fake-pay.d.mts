import type { IncomingMessage, ServerResponse } from "node:http";
export declare const FAKE_PAY: { rzpKeyId: string; rzpSecret: string; rzpWebhookSecret: string; stripeKey: string; stripeWebhookSecret: string; ppClientId: string; ppSecret: string; ppWebhookId: string };
export declare function signRazorpayWebhook(raw: string): string;
export declare function signStripeWebhook(raw: string, t?: number): string;
export declare function signPaypalWebhook(raw: string, webhookId?: string): Record<string, string>;
export declare function handlePay(req: IncomingMessage, res: ServerResponse, raw: string): boolean;
