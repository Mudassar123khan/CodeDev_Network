/**
 * Contact Submission Notification Email Template
 */
export const getContactEmailTemplate = ({ name, email, type, subject, message }) => {
  const categoryLabel = type ? type.toUpperCase() : "QUERY";
  const formattedSubject = `[CodeDev ${categoryLabel}] ${subject}`;

  const text = `You received a new submission on CodeDev Network:\n\nName: ${name}\nEmail: ${email}\nType: ${type}\nSubject: ${subject}\n\nMessage:\n${message}\n\n---\nCodeDev Network Notification`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px; color: #1f2937;">
      <h2 style="color: #f59e0b; margin-top: 0; font-size: 20px;">New Message on CodeDev Network</h2>
      <div style="margin-bottom: 16px;">
        <p style="margin: 4px 0;"><strong>Category:</strong> <span style="text-transform: capitalize; background: #f3f4f6; padding: 2px 8px; border-radius: 4px; font-weight: 500;">${type ? type.replace(/_/g, " ") : "Query"}</span></p>
        <p style="margin: 4px 0;"><strong>Sender:</strong> ${name} &lt;<a href="mailto:${email}" style="color: #2563eb;">${email}</a>&gt;</p>
        <p style="margin: 4px 0;"><strong>Subject:</strong> ${subject}</p>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
      <div style="background: #f9fafb; padding: 16px; border-radius: 6px; white-space: pre-wrap; line-height: 1.6; font-size: 14px; border: 1px solid #f3f4f6;">
${message}
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
      <p style="font-size: 12px; color: #6b7280; margin-bottom: 0;">Hit "Reply" in your email client to respond directly to ${email}.</p>
    </div>
  `;

  return { subject: formattedSubject, text, html };
};
