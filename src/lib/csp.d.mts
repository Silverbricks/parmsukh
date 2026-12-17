export declare const siteCsp: (isProd: boolean) => string;
export declare const CHECKOUT_PATH: RegExp;
export declare function checkoutCsp(isProd: boolean, env?: { RAZORPAY_CHECKOUT_JS?: string }): string;
export declare const SITE_PERMISSIONS: string;
export declare const CHECKOUT_PERMISSIONS: string;
