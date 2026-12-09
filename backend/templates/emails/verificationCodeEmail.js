/**
 * Signup Email Verification Code Template
 * Clean, simple, and professional template adhering to CodeDev Network platform theme.
 */
export const getVerificationCodeEmailTemplate = ({
  username = "Developer",
  code,
  expiresIn = "10 minutes",
  clientUrl = "https://codedev-network-jmi.onrender.com",
  appName = "CodeDev Network",
}) => {
  const formattedSubject = `Verify Your Email Address - ${appName}`;

  const text =
    `Hello ${username},\n\n` +
    `Thank you for signing up on ${appName}.\n\n` +
    `Please use the verification code below to complete your registration:\n\n` +
    `Verification Code: ${code}\n\n` +
    `This code is valid for ${expiresIn}. Do not share this code with anyone.\n\n` +
    `If you did not initiate this request, you can safely ignore this email.\n\n` +
    `Best regards,\nThe ${appName} Team\n${clientUrl}`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px 16px; background-color: #f9fafb; color: #1f2937;">
      <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">

        <!-- Header -->
        <div style="background-color: #111827; padding: 24px 24px 20px 24px; text-align: center;">
          <h1 style="color: #ffa116; margin: 0; font-size: 22px; font-weight: 700; letter-spacing: -0.3px;">
            ${appName}
          </h1>
          <p style="color: #9ca3af; font-size: 13px; margin: 4px 0 0 0;">
            Email Verification
          </p>
        </div>

        <!-- Body -->
        <div style="padding: 28px 24px; line-height: 1.6;">
          <p style="font-size: 15px; margin: 0 0 16px 0; color: #111827;">
            Hello <strong>${username}</strong>,
          </p>

          <p style="font-size: 14px; margin: 0 0 20px 0; color: #374151;">
            Thank you for registering on <strong>${appName}</strong>. Enter the following 6-digit verification code on the signup page to verify your email address and complete your account creation.
          </p>

          <!-- Verification Code Box -->
          <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-left: 4px solid #ffa116; border-radius: 6px; padding: 20px; margin: 24px 0; text-align: center;">
            <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">
              Verification Code
            </div>
            <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #111827; padding-left: 8px;">
              ${code}
            </div>
          </div>

          <p style="font-size: 13.5px; margin: 0 0 12px 0; color: #4b5563;">
            This verification code will expire in <strong>${expiresIn}</strong>. For your security, please do not share this code with anyone.
          </p>

          <p style="font-size: 13px; margin: 0 0 20px 0; color: #6b7280;">
            If you did not request to create an account on ${appName}, you can safely ignore this email.
          </p>

          <p style="font-size: 13.5px; color: #6b7280; margin: 24px 0 0 0;">
            Best regards,<br />
            <strong>The ${appName} Team</strong>
          </p>
        </div>

        <!-- Footer -->
        <div style="background-color: #f9fafb; border-top: 1px solid #f3f4f6; padding: 14px 24px; text-align: center;">
          <p style="font-size: 12px; color: #9ca3af; margin: 0; line-height: 1.5;">
            Sent by <a href="${clientUrl}" style="color: #6b7280; text-decoration: underline;">${appName}</a>.
          </p>
        </div>

      </div>
    </div>
  `;

  return { subject: formattedSubject, text, html };
};
