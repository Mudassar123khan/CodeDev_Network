/**
 * Password Reset Email Template
 */
export const getPasswordResetEmailTemplate = ({
  recipientName = "Developer",
  resetLink,
  expiresIn = "15 minutes",
  appName = "CodeDev-Network",
}) => {
  const formattedSubject = `Reset Your ${appName} Password`;
  const text = `Hello ${recipientName},\n\nYou requested to reset your password on ${appName}.\nPlease use the link below to reset your password (valid for ${expiresIn}):\n\n${resetLink}\n\nIf you did not request this, please ignore this email and your password will remain unchanged.\n\n---\n${appName} Team`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; padding: 28px 24px; border: 1px solid #e5e7eb; border-radius: 10px; color: #1f2937; background: #ffffff;">
      <div style="margin-bottom: 24px; text-align: center;">
        <h1 style="color: #ffa116; margin: 0; font-size: 24px; font-weight: 700;">${appName}</h1>
        <p style="color: #6b7280; font-size: 14px; margin-top: 4px;">Password Reset Request</p>
      </div>

      <div style="margin-bottom: 20px;">
        <p style="font-size: 15px; line-height: 1.5; color: #374151;">Hello <strong>${recipientName}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #374151;">
          We received a request to reset your password for your ${appName} account. Click the button below to create a new password:
        </p>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" style="background-color: #ffa116; color: #1b1b1b; padding: 12px 28px; border-radius: 6px; font-size: 15px; font-weight: 600; text-decoration: none; display: inline-block;">
          Reset Password
        </a>
      </div>

      <div style="background: #f9fafb; border-radius: 6px; padding: 14px 16px; margin: 24px 0; border: 1px solid #f3f4f6;">
        <p style="font-size: 13px; color: #6b7280; margin: 0 0 6px 0;">Or copy and paste this link into your browser:</p>
        <a href="${resetLink}" style="font-size: 12.5px; color: #2563eb; word-break: break-all;">${resetLink}</a>
      </div>

      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;" />

      <p style="font-size: 12px; color: #9ca3af; line-height: 1.5; margin: 0;">
        ⏱ This password reset link is valid for <strong>${expiresIn}</strong>.<br />
        If you did not request this password reset, you can safely ignore this email. Your account remains secure.
      </p>
    </div>
  `;

  return { subject: formattedSubject, text, html };
};
