import nodemailer from 'nodemailer';
import { formatPrice } from './utils';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface StockAlertParams {
  to: string;
  productName: string;
  productUrl: string;
  price?: number;
  autoOrdered?: boolean;
}

export async function sendStockAlert({
  to,
  productName,
  productUrl,
  price,
  autoOrdered,
}: StockAlertParams): Promise<void> {
  const subject = autoOrdered
    ? `[Grabit] 已自动下单: ${productName}`
    : `[Grabit] 商品有货提醒: ${productName}`;

  const priceText = price ? `当前价格: ${formatPrice(price)}` : '';

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">${autoOrdered ? '已自动下单' : '商品有货啦!'}</h2>
      <p>您关注的商品 <strong>${productName}</strong> 现在有货了!</p>
      ${priceText ? `<p style="font-size: 18px; color: #dc2626;">${priceText}</p>` : ''}
      ${autoOrdered ? '<p style="color: #16a34a; font-weight: bold;">系统已按您的设置自动下单，请查看订单详情。</p>' : ''}
      <a href="${productUrl}"
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 16px;">
        ${autoOrdered ? '查看商品' : '立即购买'}
      </a>
      <hr style="margin-top: 32px; border: none; border-top: 1px solid #e5e7eb;" />
      <p style="color: #6b7280; font-size: 12px;">
        此邮件由 Grabit 自动发送，请勿回复。
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Grabit <noreply@grabit.app>',
    to,
    subject,
    html,
  });
}

export async function sendOrderConfirmation({
  to,
  productName,
  productUrl,
  price,
  orderRef,
}: StockAlertParams & { orderRef?: string }): Promise<void> {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #16a34a;">订单确认</h2>
      <p>您的订单已成功创建!</p>
      <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <p><strong>商品:</strong> ${productName}</p>
        ${price ? `<p><strong>价格:</strong> ${formatPrice(price)}</p>` : ''}
        ${orderRef ? `<p><strong>订单号:</strong> ${orderRef}</p>` : ''}
      </div>
      <a href="${productUrl}"
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
        查看订单
      </a>
      <hr style="margin-top: 32px; border: none; border-top: 1px solid #e5e7eb;" />
      <p style="color: #6b7280; font-size: 12px;">
        此邮件由 Grabit 自动发送，请勿回复。
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Grabit <noreply@grabit.app>',
    to,
    subject: `[Grabit] 订单确认: ${productName}`,
    html,
  });
}
