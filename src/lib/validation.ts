import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-()]/g, "").replace(/^(\+91|91|0)/, ""))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: "Enter a valid 10-digit Indian mobile number (starts with 6–9).",
  });

export const indianPincodeSchema = z
  .string()
  .trim()
  .refine((val) => /^[1-9][0-9]{5}$/.test(val), {
    message: "Enter a valid 6-digit Indian pincode.",
  });

export const bookingSchema = z.object({
  zone: z.enum(["standard", "pro", "bootcamp"]),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid session date."),
  timeSlot: z.string().min(1, "Select a start time slot."),
  duration: z.enum(["1hr", "3hr", "5hr", "night"]),
  seatCount: z.number().int().min(1).max(10),
  seatIds: z.array(z.string()).min(1, "Select at least one seat."),
  customerName: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters)."),
  customerPhone: indianPhoneSchema,
  paymentMethod: z.enum(["online", "venue"]).default("online"),
  totalInr: z.number().int().positive(),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const storeOrderItemSchema = z.object({
  productId: z.string().min(1),
  title: z.string().min(1),
  qty: z.number().int().min(1).max(20),
  priceInr: z.number().int().positive(),
});

export const storeOrderSchema = z.object({
  items: z.array(storeOrderItemSchema).min(1, "Your cart is empty."),
  pincode: indianPincodeSchema,
  customerName: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters)."),
  customerPhone: indianPhoneSchema,
  totalInr: z.number().int().positive(),
});

export type StoreOrderInput = z.infer<typeof storeOrderSchema>;

export const razorpayOrderSchema = z.object({
  amountInr: z.number().int().min(1, "Order amount must be at least ₹1."),
  purpose: z.enum(["store_order", "arena_booking"]),
  referenceId: z.string().min(1, "Reference ID is required."),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email."),
  password: z.string().min(1, "Password is required."),
});

export const adminProductSchema = z.object({
  title: z.string().trim().min(2, "Product name is required."),
  brand: z.enum(["AMD", "Intel", "NVIDIA", "ASUS", "MSI", "Corsair", "NZXT"]),
  category: z.enum([
    "Graphics Card",
    "Processor",
    "RAM",
    "Motherboard",
    "Headset",
    "Power Supply",
    "Mouse",
    "Keyboard",
    "Monitor",
    "Cabinet",
    "AIO",
    "Air Cooler",
    "SSD",
    "Gamepad",
    "Laptop Cooling Pad",
    "Mousepad",
    "Router",
  ]),
  spec: z.string().trim().min(3, "Key 1-line spec is required."),
  description: z.string().trim().optional().default(""),
  priceInr: z.number().int().positive("Price must be greater than ₹0."),
  stockCount: z.number().int().min(0, "Stock cannot be negative."),
  isActive: z.boolean().default(true),
  imageUrl: z.string().trim().min(1, "Product image is required."),
  badge: z.string().trim().optional().nullable(),
});

export const adminProductPatchSchema = adminProductSchema.partial();

export const adminOrderStatusSchema = z.object({
  orderStatus: z.enum([
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).optional(),
});

export const adminBookingStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "checked_in",
    "completed",
    "cancelled",
  ]),
});

export const adminWalkInBookingSchema = bookingSchema.extend({
  paymentMethod: z.enum(["online", "venue"]).default("venue"),
});
