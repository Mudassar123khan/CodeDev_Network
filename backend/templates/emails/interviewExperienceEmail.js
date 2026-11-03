/**
 * New Interview Experience Email Template
 * Clean, simple, and professional template adhering to CodeDev Network platform theme.
 */
export const getInterviewExperienceEmailTemplate = ({
  username = "Developer",
  companyName = "Company",
  role = "Software Engineer",
  authorName = "Community Member",
  outcome = "cleared",
  roundsCount = "Multiple Rounds",
  experienceLevel = "Fresher / Student",
  difficulty = "Medium",
  prepTips = "",
  customMessage = "",
  interviewUrl = "https://codedev-network-jmi.onrender.com/interviews",
  clientUrl = "https://codedev-network-jmi.onrender.com",
  appName = "CodeDev Network",
}) => {
  const formattedSubject = `New Interview Experience: ${companyName} (${role}) - ${appName}`;

  const text = `Hello ${username},\n\n` +
    `A new interview experience for ${companyName} (${role}) has been published on ${appName}.\n\n` +
    `Experience Details:\n` +
    `- Company: ${companyName}\n` +
    `- Role: ${role}\n` +
    `- Contributed By: ${authorName}\n` +
    `- Experience Level: ${experienceLevel}\n` +
    `- Difficulty: ${difficulty}\n` +
    (customMessage ? `\nNote from Admin:\n${customMessage}\n` : "") +
    `\nYou can view the full interview experience here:\n${interviewUrl}\n\n` +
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
            Interview Experiences
          </p>
        </div>

        <!-- Body -->
        <div style="padding: 28px 24px; line-height: 1.6;">
          <p style="font-size: 15px; margin: 0 0 16px 0; color: #111827;">
            Hello <strong>${username}</strong>,
          </p>

          <p style="font-size: 14px; margin: 0 0 20px 0; color: #374151;">
            A new interview experience for <strong>${companyName}</strong> has been shared on <strong>${appName}</strong>.
          </p>

          <!-- Details Table -->
          <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px 20px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13.5px; color: #374151;">
              <tr>
                <td style="padding: 6px 0; width: 38%; color: #6b7280; font-weight: 500;">Company</td>
                <td style="padding: 6px 0; color: #111827; font-weight: 600;">${companyName}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #6b7280; font-weight: 500;">Role</td>
                <td style="padding: 6px 0; color: #111827;">${role}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #6b7280; font-weight: 500;">Shared By</td>
                <td style="padding: 6px 0; color: #111827;">${authorName}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #6b7280; font-weight: 500;">Level</td>
                <td style="padding: 6px 0; color: #111827;">${experienceLevel}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #6b7280; font-weight: 500;">Difficulty</td>
                <td style="padding: 6px 0; color: #111827;">(${difficulty})</td>
              </tr>

            </table>
          </div>

          ${customMessage ? `
            <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 12px 16px; margin: 20px 0; font-size: 13.5px; color: #374151;">
              <strong style="color: #111827; display: block; margin-bottom: 4px;">Note from Admin:</strong>
              ${customMessage}
            </div>
          ` : ""}

          <!-- CTA Button -->
          <div style="text-align: center; margin: 28px 0 20px 0;">
            <a href="${interviewUrl}" style="background-color: #ffa116; color: #111827; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: 600; text-decoration: none; display: inline-block;">
              View Interview Experience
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
