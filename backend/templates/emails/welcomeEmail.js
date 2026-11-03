/**
 * User Welcome Email Template
 */
export const getWelcomeEmailTemplate = ({
  username = "Developer",
  clientUrl = "https://codedev-network-jmi.onrender.com",
  appName = "CodeDev Network",
}) => {
  const formattedSubject = `Welcome to ${appName}, ${username}! 👋`;

  const text = `Hi ${username},\n\nWelcome to ${appName}! We're thrilled to have you join our developer community.\n\nCodeDev Network helps you track your competitive programming stats across platforms (LeetCode, Codeforces, CodeChef, and GeeksforGeeks), participate in contests, practice coding challenges, and prepare for interviews.\n\nVisit your dashboard to get started: ${clientUrl}\n\nIf you ever have any questions or feedback, feel free to reply directly to this email.\n\nHappy coding!\n\nWarm regards,\nThe ${appName} Team`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px 16px; background-color: #f9fafb; color: #1f2937;">
      <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">
        
        <div style="background-color: #111827; padding: 28px 24px; text-align: center;">
          <h1 style="color: #ffa116; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.3px;">
            ${appName}
          </h1>
          <p style="color: #9ca3af; font-size: 13px; margin: 6px 0 0 0;">
            Welcome to the Developer Community
          </p>
        </div>

        <div style="padding: 28px 24px; line-height: 1.6;">
          <p style="font-size: 16px; margin: 0 0 16px 0; color: #111827;">
            Hi <strong>${username}</strong>, 👋
          </p>

          <p style="font-size: 14.5px; margin: 0 0 16px 0; color: #374151;">
            Welcome to <strong>${appName}</strong>! We're truly glad to have you join our community.
          </p>

          <p style="font-size: 14.5px; margin: 0 0 20px 0; color: #374151;">
            CodeDev Network is built to help you track your coding progress across platforms like LeetCode, Codeforces, CodeChef, and GeeksforGeeks, take part in contests, and prepare for technical interviews.
          </p>

          <div style="text-align: center; margin: 28px 0;">
            <a href="${clientUrl}" style="background-color: #ffa116; color: #111827; padding: 12px 28px; border-radius: 6px; font-size: 14.5px; font-weight: 600; text-decoration: none; display: inline-block;">
              Go to CodeDev Network
            </a>
          </div>

          <p style="font-size: 13.5px; margin: 0 0 12px 0; color: #6b7280;">
            If you ever have any questions, feedback, or need assistance, simply reply directly to this email. We'd love to hear from you.
          </p>

          <p style="font-size: 14px; margin: 24px 0 0 0; color: #374151;">
            Happy coding!<br />
            <strong>The ${appName} Team</strong>
          </p>
        </div>

        <div style="background-color: #f9fafb; border-top: 1px solid #f3f4f6; padding: 14px 24px; text-align: center;">
          <p style="font-size: 12px; color: #9ca3af; margin: 0; line-height: 1.5;">
            You received this email because you created an account on <a href="${clientUrl}" style="color: #6b7280; text-decoration: underline;">${appName}</a>.
          </p>
        </div>

      </div>
    </div>
  `;

  return { subject: formattedSubject, text, html };
};
