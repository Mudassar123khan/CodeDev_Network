/**
 * Profile Synced Email Template
 * Clean, simple, and professional template adhering to CodeDev Network platform theme.
 */
export const getProfileSyncedEmailTemplate = ({
  username = "Developer",
  platforms = ["LeetCode", "Codeforces", "CodeChef", "GeeksforGeeks"],
  customMessage = "",
  profileUrl = "https://codedev-network-jmi.onrender.com/profile",
  clientUrl = "https://codedev-network-jmi.onrender.com",
  appName = "CodeDev Network",
}) => {
  const formattedSubject = `Your Profile Has Been Synced - ${appName}`;

  const platformListStr = Array.isArray(platforms) && platforms.length > 0
    ? platforms.join(", ")
    : "LeetCode, Codeforces, CodeChef, GeeksforGeeks";

  const text = `Hello ${username},\n\n` +
    `Your competitive programming profile on ${appName} has been successfully synchronized.\n\n` +
    `Connected Platforms:\n` +
    `${platformListStr}\n\n` +
    `Updates Included:\n` +
    `- Contest ratings and rankings refreshed\n` +
    `- Problem solve counts verified and updated\n` +
    `- Campus leaderboard standing recalculated\n` +
    (customMessage ? `\nNote from Admin:\n${customMessage}\n` : "") +
    `\nYou can view your updated profile here:\n${profileUrl}\n\n` +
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
            Profile Synchronization
          </p>
        </div>

        <!-- Body -->
        <div style="padding: 28px 24px; line-height: 1.6;">
          <p style="font-size: 15px; margin: 0 0 16px 0; color: #111827;">
            Hello <strong>${username}</strong>,
          </p>

          <p style="font-size: 14px; margin: 0 0 16px 0; color: #374151;">
            Your competitive programming profile on <strong>${appName}</strong> has been successfully synchronized.
          </p>

          <p style="font-size: 14px; margin: 0 0 20px 0; color: #374151;">
            Your latest leaderboard standings are now updated.
          </p>

          <!-- Platforms Box -->
          <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 14px 18px; margin: 20px 0;">
            <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">
              Platforms Synchronized
            </div>
            <div style="font-size: 14px; color: #111827; font-weight: 500;">
              ${platformListStr}
            </div>
          </div>

          <!-- Updates List -->
          <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 14px 18px; margin: 20px 0;">
            <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
              Summary of Updates
            </div>
            <ul style="margin: 0; padding-left: 18px; font-size: 13.5px; color: #374151; line-height: 1.7;">
              <li>Unified solve count verified with recent platform submissions.</li>
              <li>Campus leaderboard standing recalculated.</li>
            </ul>
          </div>

          ${customMessage ? `
            <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 12px 16px; margin: 20px 0; font-size: 13.5px; color: #374151;">
              <strong style="color: #111827; display: block; margin-bottom: 4px;">Note from Admin:</strong>
              ${customMessage}
            </div>
          ` : ""}

          <!-- CTA Button -->
          <div style="text-align: center; margin: 28px 0 20px 0;">
            <a href="${profileUrl}" style="background-color: #ffa116; color: #111827; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: 600; text-decoration: none; display: inline-block;">
              View Your Profile
            </a>
          </div>

          <p style="font-size: 13.5px; color: #6b7280; margin: 24px 0 0 0;">
            Best regards,<br />
            <strong>The ${appName} Team</strong>
          </p>
        </div>

        <!-- Footer -->
        <div style="background-color: #f9fafb; border-top: 1px solid #f3f4f6; padding: 14px 24px; text-align: center;">
          <p style="font-size: 12px; color: #9ca3af; margin: 0; line-height: 1.5;">
            You received this email because you are a registered user on <a href="${clientUrl}" style="color: #6b7280; text-decoration: underline;">${appName}</a>.
          </p>
        </div>

      </div>
    </div>
  `;

  return { subject: formattedSubject, text, html };
};
