import dns from "node:dns";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import {
  getContactEmailTemplate,
  getPasswordResetEmailTemplate,
  getWelcomeEmailTemplate,
  getInterviewExperienceEmailTemplate,
  getProfileSyncedEmailTemplate,
  getVerificationCodeEmailTemplate,
} from "../templates/emails/index.js";

// Ensure IPv4 first to avoid hanging on IPv6
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

dotenv.config();

const getMailServiceBaseUrl = () => {
  return (process.env.MAIL_SERVICE_URL || "https://mail-service-nine-alpha.vercel.app").replace(/\/$/, "");
};

// Reusable SMTP Transporter (Fallback for local dev or if microservice is unreachable)
let smtpTransporter = null;
const getSmtpTransporter = () => {
  if (!smtpTransporter && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    smtpTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587", 10),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
  }
  return smtpTransporter;
};

const sendViaSmtp = async ({ to, subject, text, html, replyTo }) => {
  try {
    const transporter = getSmtpTransporter();
    if (!transporter) {
      console.warn("[MailService] SMTP credentials not configured.");
      return false;
    }
    const info = await transporter.sendMail({
      from: `"${process.env.APP_NAME || "CodeDev Network"}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
      replyTo: replyTo || process.env.EMAIL_USER,
    });
    console.log(`[MailService] SMTP email sent successfully to ${to} (MessageId: ${info.messageId})`);
    return true;
  } catch (err) {
    console.error("[MailService] SMTP send error:", err.message);
    return false;
  }
};

/**
 * Sends email via dedicated Vercel Mail Service (Port 443 HTTPS)
 * Method: POST
 * URL: https://mail-service-nine-alpha.vercel.app/api/mail/send-email
 */
const sendViaMicroserviceEmail = async ({ to, subject, text, html, replyTo }) => {
  const url = `${getMailServiceBaseUrl()}/api/mail/send-email`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to,
        subject,
        text,
        html,
        ...(replyTo ? { replyTo } : {}),
      }),
      signal: AbortSignal.timeout(20000),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) {
      console.error("[MailService] Send email API error:", data);
      return false;
    }

    console.log(`[MailService] Email sent successfully to ${to} (MessageId: ${data.data?.messageId || "ok"})`);
    return true;
  } catch (error) {
    console.error("[MailService] Send email request failed:", error.message);
    return false;
  }
};

/**
 * Sends email trying microservice first, then falling back to SMTP
 */
export const sendBroadcastEmail = async ({ to, subject, text, html, replyTo }) => {
  // 1. Primary: dedicated mail microservice
  const sent = await sendViaMicroserviceEmail({ to, subject, text, html, replyTo });
  if (sent) return true;

  // 2. Fallback: SMTP if available
  console.warn(`[MailService] Microservice delivery failed for ${to}, attempting SMTP fallback...`);
  return await sendViaSmtp({ to, subject, text, html, replyTo });
};

/**
 * Sends password reset email via dedicated Vercel Mail Service (Port 443 HTTPS)
 */
const sendViaMicroserviceResetPassword = async ({
  to,
  recipientName,
  resetLink,
  expiresIn = "15 minutes",
  appName = "CodeDev-Network",
}) => {
  const url = `${getMailServiceBaseUrl()}/api/mail/send-reset-password`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to,
        recipientName: recipientName || "Developer",
        resetLink,
        expiresIn,
        appName,
      }),
      signal: AbortSignal.timeout(20000),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) {
      console.error("[MailService] Reset password API error:", data);
      return false;
    }

    console.log(`[MailService] Password reset email sent successfully to ${to} (MessageId: ${data.data?.messageId || "ok"})`);
    return true;
  } catch (error) {
    console.error("[MailService] Reset password request failed:", error.message);
    return false;
  }
};

/**
 * Sends contact/suggestion notification email to admin via dedicated mail microservice
 */
export const sendContactNotificationEmail = async ({ name, email, type, subject, message }) => {
  const adminEmail = process.env.ADMIN_EMAIL || "12mudassarkhan@gmail.com";
  const { subject: formattedSubject, text, html } = getContactEmailTemplate({ name, email, type, subject, message });

  return await sendBroadcastEmail({
    to: adminEmail,
    subject: formattedSubject,
    text,
    html,
    replyTo: email,
  });
};

/**
 * Sends password reset email to a user with secure token link
 */
export const sendPasswordResetEmail = async ({
  to,
  resetUrl,
  resetLink,
  username,
  recipientName,
  expiresIn = "15 minutes",
  appName = "CodeDev-Network",
}) => {
  const finalLink = resetLink || resetUrl;
  const finalName = recipientName || username || "Developer";

  // 1. Primary: dedicated reset-password endpoint on mail microservice
  const sent = await sendViaMicroserviceResetPassword({
    to,
    recipientName: finalName,
    resetLink: finalLink,
    expiresIn,
    appName,
  });
  if (sent) return true;

  // 2. Fallback: general send-email endpoint using reset template
  console.warn("[MailService] Dedicated reset endpoint failed, trying general mail service...");

  const { subject: formattedSubject, text, html } = getPasswordResetEmailTemplate({
    recipientName: finalName,
    resetLink: finalLink,
    expiresIn,
    appName,
  });

  return await sendBroadcastEmail({
    to,
    subject: formattedSubject,
    text,
    html,
  });
};

/**
 * Sends a warm, simple welcome email to a new user after registration
 */
export const sendWelcomeEmail = async ({
  to,
  username,
  appName = "CodeDev Network",
}) => {
  if (!to) {
    console.warn("[MailService] No recipient email provided for welcome email.");
    return false;
  }

  try {
    const finalName = username || "Developer";
    const clientUrl = (process.env.CLIENT_URL || "https://codedev-network-jmi.onrender.com").replace(/\/$/, "");
    const supportEmail = process.env.ADMIN_EMAIL || "12mudassarkhan@gmail.com";

    const { subject: formattedSubject, text, html } = getWelcomeEmailTemplate({
      username: finalName,
      clientUrl,
      appName,
    });

    return await sendBroadcastEmail({
      to,
      subject: formattedSubject,
      text,
      html,
      replyTo: supportEmail,
    });
  } catch (error) {
    console.error("[MailService] Unexpected error sending welcome email:", error.message);
    return false;
  }
};

/**
 * Sends a 6-digit email verification code during user signup
 */
export const sendVerificationCodeEmail = async ({
  to,
  username,
  code,
  expiresIn = "10 minutes",
  appName = "CodeDev Network",
}) => {
  if (!to || !code) {
    console.warn("[MailService] Recipient email and verification code are required.");
    return false;
  }

  try {
    const finalName = username || "Developer";
    const clientUrl = (process.env.CLIENT_URL || "https://codedev-network-jmi.onrender.com").replace(/\/$/, "");
    const supportEmail = process.env.ADMIN_EMAIL || "12mudassarkhan@gmail.com";

    const { subject: formattedSubject, text, html } = getVerificationCodeEmailTemplate({
      username: finalName,
      code,
      expiresIn,
      clientUrl,
      appName,
    });

    return await sendBroadcastEmail({
      to,
      subject: formattedSubject,
      text,
      html,
      replyTo: supportEmail,
    });
  } catch (error) {
    console.error("[MailService] Unexpected error sending verification email:", error.message);
    return false;
  }
};

/**
 * Sends a single New Interview Experience email
 */
export const sendInterviewExperienceNotification = async ({
  to,
  username,
  companyName,
  role,
  authorName,
  outcome,
  roundsCount,
  experienceLevel,
  difficulty,
  prepTips,
  customMessage,
  interviewUrl,
}) => {
  const clientUrl = (process.env.CLIENT_URL || "https://codedev-network-jmi.onrender.com").replace(/\/$/, "");
  const supportEmail = process.env.ADMIN_EMAIL || "12mudassarkhan@gmail.com";

  const { subject, text, html } = getInterviewExperienceEmailTemplate({
    username: username || "Developer",
    companyName,
    role,
    authorName,
    outcome,
    roundsCount,
    experienceLevel,
    difficulty,
    prepTips,
    customMessage,
    interviewUrl,
    clientUrl,
  });

  return await sendBroadcastEmail({
    to,
    subject,
    text,
    html,
    replyTo: supportEmail,
  });
};

/**
 * Sends a single Profile Synced email
 */
export const sendProfileSyncedNotification = async ({
  to,
  username,
  platforms,
  customMessage,
  profileUrl,
}) => {
  const clientUrl = (process.env.CLIENT_URL || "https://codedev-network-jmi.onrender.com").replace(/\/$/, "");
  const supportEmail = process.env.ADMIN_EMAIL || "12mudassarkhan@gmail.com";

  const { subject, text, html } = getProfileSyncedEmailTemplate({
    username: username || "Developer",
    platforms,
    customMessage,
    profileUrl,
    clientUrl,
  });

  return await sendBroadcastEmail({
    to,
    subject,
    text,
    html,
    replyTo: supportEmail,
  });
};

/**
 * Broadcasts an email to a batch of recipients with bounded concurrency
 */
export const broadcastEmailBatch = async ({
  recipients = [], // Array of { email, username }
  type = "interview", // 'interview' | 'profile_synced' | 'custom'
  templateData = {},
  customSubject = "",
  customMessage = "",
}) => {
  if (!Array.isArray(recipients) || recipients.length === 0) {
    return { success: false, total: 0, sentCount: 0, failedCount: 0, failedEmails: [] };
  }

  const results = {
    total: recipients.length,
    sentCount: 0,
    failedCount: 0,
    failedEmails: [],
  };

  const clientUrl = (process.env.CLIENT_URL || "https://codedev-network-jmi.onrender.com").replace(/\/$/, "");
  const supportEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER || "12mudassarkhan@gmail.com";

  // Process in chunks of 5 to balance speed and avoid hitting rate limits
  const CONCURRENCY = 5;
  for (let i = 0; i < recipients.length; i += CONCURRENCY) {
    const chunk = recipients.slice(i, i + CONCURRENCY);
    await Promise.all(
      chunk.map(async (recipient) => {
        const to = recipient.email;
        const username = recipient.username || "Developer";

        let subject = customSubject;
        let text = "";
        let html = "";

        if (type === "interview") {
          const templ = getInterviewExperienceEmailTemplate({
            username,
            clientUrl,
            ...templateData,
            customMessage,
          });
          subject = customSubject || templ.subject;
          text = templ.text;
          html = templ.html;
        } else if (type === "profile_synced") {
          const templ = getProfileSyncedEmailTemplate({
            username,
            clientUrl,
            ...templateData,
            customMessage,
          });
          subject = customSubject || templ.subject;
          text = templ.text;
          html = templ.html;
        } else {
          subject = customSubject || "Announcement from CodeDev Network";
          text = customMessage || `Hi ${username},\n\nAnnouncement from CodeDev Network.`;
          html = templateData.html || `
            <div style="font-family: sans-serif; max-width: 600px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
              <h2 style="color: #ffa116; margin-top: 0;">CodeDev Network</h2>
              <p>Hi <strong>${username}</strong>,</p>
              <div style="margin: 16px 0; line-height: 1.6;">${customMessage || ""}</div>
            </div>
          `;
        }

        const sent = await sendBroadcastEmail({
          to,
          subject,
          text,
          html,
          replyTo: supportEmail,
        });

        if (sent) {
          results.sentCount++;
        } else {
          results.failedCount++;
          results.failedEmails.push(to);
        }
      })
    );
  }

  results.success = results.sentCount > 0;
  return results;
};
