import nodemailer, { Transporter } from "nodemailer";
import { formatNaira, formatDate } from "@/lib/utils";

const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587");
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASSWORD = process.env.SMTP_PASSWORD || "";
const EMAIL_FROM = process.env.EMAIL_FROM || "Mide's Meal Place <noreply@midesmealplace.com>";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "";

let transporter: Transporter | null = null;

function getTransporter() {
  if (!transporter && SMTP_USER && SMTP_PASSWORD) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASSWORD,
      },
    });
  }
  return transporter;
}

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const transport = getTransporter();
  if (!transport) {
    console.warn("Email not configured - skipping send");
    return false;
  }

  try {
    await transport.sendMail({
      from: EMAIL_FROM,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error("Email send error:", error);
    return false;
  }
}

export async function sendOrderConfirmationEmail(order: any): Promise<boolean> {
  const subtotal = order.orderItems.reduce((sum: number, item: any) => sum + Number(item.priceAtOrder) * item.quantity, 0);
  const DELIVERY_FEE = 1000;
  const total = subtotal + DELIVERY_FEE;

  const itemsHtml = order.orderItems.map((item: any) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.menuItem?.name || "Item"}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatNaira(Number(item.priceAtOrder))}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatNaira(Number(item.priceAtOrder) * item.quantity)}</td>
    </tr>
  `).join("");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Mide's Meal Place</h1>
        <p style="color: #fecaca; margin: 8px 0 0;">Order Confirmation</p>
      </div>
      
      <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 18px; margin-bottom: 16px;">Hi ${order.customerName},</p>
        
        <p>Thank you for your order! We've received your payment and your meal is being prepared.</p>
        
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin: 24px 0;">
          <p style="margin: 0; font-weight: 600; color: #166534;">Order #${order.id.slice(0, 8).toUpperCase()}</p>
          <p style="margin: 8px 0 0; color: #15803d;">Placed on ${formatDate(order.createdAt)}</p>
        </div>

        <h3 style="border-bottom: 2px solid #dc2626; padding-bottom: 8px; margin-bottom: 16px;">Order Details</h3>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <thead>
            <tr style="background: #f9fafb;">
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Item</th>
              <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qty</th>
              <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e5e7eb;">Price</th>
              <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e5e7eb;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="border-top: 2px solid #e5e7eb; padding-top: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span>Subtotal</span>
            <span>${formatNaira(subtotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span>Delivery Fee</span>
            <span>${formatNaira(DELIVERY_FEE)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 18px; border-top: 2px solid #e5e7eb; padding-top: 16px;">
            <span>Total</span>
            <span>${formatNaira(total)}</span>
          </div>
        </div>

        <div style="margin-top: 24px; padding: 16px; background: #f9fafb; border-radius: 8px;">
          <h4 style="margin: 0 0 8px;">Delivery Address</h4>
          <p style="margin: 0; white-space: pre-line;">${order.customerAddress}</p>
        </div>

        <div style="margin-top: 24px; text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/order/${order.id}" 
             style="display: inline-block; background: #dc2626; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Track Your Order
          </a>
        </div>

        <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;">
        
        <p style="color: #6b7280; font-size: 14px; text-align: center;">
          Questions? Reply to this email or contact us at ${ADMIN_EMAIL}<br>
          Mide's Meal Place - Authentic Nigerian Cuisine
        </p>
      </div>
    </body>
    </html>
  `;

  return sendEmail(order.customerEmail, `Order Confirmed - #${order.id.slice(0, 8).toUpperCase()}`, html);
}

export async function sendAdminNewOrderEmail(order: any): Promise<boolean> {
  if (!ADMIN_EMAIL) return false;

  const subtotal = order.orderItems.reduce((sum: number, item: any) => sum + Number(item.priceAtOrder) * item.quantity, 0);
  const DELIVERY_FEE = 1000;
  const total = subtotal + DELIVERY_FEE;

  const itemsHtml = order.orderItems.map((item: any) => `
    <li style="margin-bottom: 8px;">
      ${item.menuItem?.name || "Item"} × ${item.quantity} — ${formatNaira(Number(item.priceAtOrder) * item.quantity)}
    </li>
  `).join("");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #dc2626; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">🔔 New Order Received</h1>
      </div>
      
      <div style="background: white; padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0; font-weight: 600; color: #991b1b;">Order #${order.id.slice(0, 8).toUpperCase()}</p>
          <p style="margin: 8px 0 0; color: #dc2626;">Total: ${formatNaira(total)}</p>
          <p style="margin: 8px 0 0; color: #dc2626;">Time: ${formatDate(order.createdAt)}</p>
        </div>

        <h3 style="margin-bottom: 16px;">Customer Details</h3>
        <ul style="list-style: none; padding: 0; margin: 0 0 24px;">
          <li><strong>Name:</strong> ${order.customerName}</li>
          <li><strong>Phone:</strong> ${order.customerPhone}</li>
          <li><strong>Email:</strong> ${order.customerEmail}</li>
          <li><strong>Address:</strong> ${order.customerAddress}</li>
          ${order.notes ? `<li><strong>Notes:</strong> ${order.notes}</li>` : ""}
        </ul>

        <h3 style="margin-bottom: 16px;">Items</h3>
        <ul style="padding-left: 20px; margin: 0 0 24px;">
          ${itemsHtml}
        </ul>

        <div style="border-top: 2px solid #e5e7eb; padding-top: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span>Subtotal</span>
            <span>${formatNaira(subtotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span>Delivery Fee</span>
            <span>${formatNaira(DELIVERY_FEE)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 18px;">
            <span>Total</span>
            <span>${formatNaira(total)}</span>
          </div>
        </div>

        <div style="margin-top: 24px; text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/orders/${order.id}" 
             style="display: inline-block; background: #dc2626; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            View in Admin Dashboard
          </a>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(ADMIN_EMAIL, `🔔 New Order #${order.id.slice(0, 8).toUpperCase()} - ${formatNaira(total)}`, html);
}