import { z } from "zod";

// OAuth token response
export const CloverTokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
  refresh_token: z.string().optional(),
  merchant_id: z.string().optional(),
  employee_id: z.string().optional(),
});
export type CloverToken = z.infer<typeof CloverTokenSchema>;

// Session stored in cookie
export const SessionSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string().optional(),
  merchantId: z.string(),
});
export type Session = z.infer<typeof SessionSchema>;

// Inventory item
export const CloverItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().int(),
  priceType: z.string().optional(),
  available: z.boolean().optional(),
  hidden: z.boolean().optional(),
});
export type CloverItem = z.infer<typeof CloverItemSchema>;

export const CloverItemsResponseSchema = z.object({
  elements: z.array(CloverItemSchema),
  href: z.string().optional(),
});
export type CloverItemsResponse = z.infer<typeof CloverItemsResponseSchema>;

// Order
export const CloverOrderSchema = z.object({
  id: z.string(),
  total: z.number().int().optional(),
  state: z.string().optional(),
  paymentState: z.string().optional(),
  title: z.string().optional(),
  createdTime: z.number().optional(),
  modifiedTime: z.number().optional(),
});
export type CloverOrder = z.infer<typeof CloverOrderSchema>;

export const CloverOrdersResponseSchema = z.object({
  elements: z.array(CloverOrderSchema),
  href: z.string().optional(),
});

// Line item
export const CloverLineItemSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  price: z.number().int(),
  item: z.object({ id: z.string() }).optional(),
});
export type CloverLineItem = z.infer<typeof CloverLineItemSchema>;

// Create order request body (from client)
export const CreateOrderBodySchema = z.object({
  items: z.array(
    z.object({
      itemId: z.string(),
      name: z.string(),
      price: z.number().int(),
      quantity: z.number().int().min(1),
    })
  ),
});
export type CreateOrderBody = z.infer<typeof CreateOrderBodySchema>;

// Checkout request
export const CheckoutRequestSchema = z.object({
  customer: z
    .object({
      email: z.string().email().optional(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
    })
    .optional(),
  shoppingCart: z.object({
    lineItems: z.array(
      z.object({
        name: z.string(),
        unitQty: z.number().int().min(1),
        price: z.number().int(),
      })
    ),
  }),
  redirectUrls: z
    .object({
      success: z.string().url().optional(),
      failure: z.string().url().optional(),
    })
    .optional(),
});
export type CheckoutRequest = z.infer<typeof CheckoutRequestSchema>;

// Checkout response
export const CheckoutResponseSchema = z.object({
  href: z.string().url(),
  checkoutSessionId: z.string(),
  createdTime: z.number().optional(),
  expirationTime: z.number().optional(),
});
export type CheckoutResponse = z.infer<typeof CheckoutResponseSchema>;

// Merchant info
export const CloverMerchantSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z
    .object({
      address1: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zip: z.string().optional(),
      country: z.string().optional(),
    })
    .optional(),
  currency: z.string().optional(),
});
export type CloverMerchant = z.infer<typeof CloverMerchantSchema>;
