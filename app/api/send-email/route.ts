import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { validateApiAuth } from '@/src/utils/apiAuth'

// Configure route segment for Vercel deployment
export const maxDuration = 30; // 30 seconds (Pro plan) or 10 (Hobby plan)
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  // Check authentication only if not using dummy data
  const authError = await validateApiAuth()
  if (authError) {
    return authError
  }

  try {
    const body = await request.json()
    const { name, email, phone, message, budget, portal, host } = body
    
    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Please fill in all required fields: name, email, and message are required' 
        },
        { 
          status: 400,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Please enter a valid email address' 
        },
        { 
          status: 400,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    }
    
    // Get SMTP configuration from environment variables
    // Support Rails-style (SMTP_ADDRESS, SMTP_USERNAME) and standard (SMTP_HOST, SMTP_USER) variable names
    const smtpHost = process.env.SMTP_ADDRESS || process.env.SMTP_HOST || 'smtp.gmail.com'
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10)
    const smtpUser = process.env.SMTP_USERNAME || process.env.SMTP_USER_NAME || process.env.SMTP_USER
    const smtpPassword = process.env.SMTP_PASSWORD
    const smtpDomain = process.env.SMTP_DOMAIN
    const smtpFrom = process.env.SMTP_FROM || smtpUser
    const smtpTo = process.env.SMTP_TO || process.env.ADMIN_EMAIL || process.env.NEXT_PUBLIC_ADMIN_EMAIL || smtpUser
    
    if (!smtpUser || !smtpPassword) {
      console.error('SMTP configuration missing:', {
        hasSMTP_USERNAME: !!process.env.SMTP_USERNAME,
        hasSMTP_USER_NAME: !!process.env.SMTP_USER_NAME,
        hasSMTP_USER: !!process.env.SMTP_USER,
        hasSMTP_PASSWORD: !!process.env.SMTP_PASSWORD,
        hasSMTP_ADDRESS: !!process.env.SMTP_ADDRESS,
        hasSMTP_HOST: !!process.env.SMTP_HOST,
      })
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email service is not configured. Please contact support.' 
        },
        { 
          status: 500,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    }
    
    if (!smtpTo) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email service is not configured. Please contact support.' 
        },
        { 
          status: 500,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    }
    
    
    // Create nodemailer transporter
    // Rails SMTP typically uses STARTTLS, so secure is false for ports 587, 25
    // secure is true only for port 465 (SSL/TLS)
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // true for 465 (SSL), false for 587/25 (STARTTLS)
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
      // Rails SMTP settings
      ...(smtpDomain && { name: smtpDomain }),
      // Enable STARTTLS for non-SSL ports (587, 25)
      ...(smtpPort !== 465 && {
        requireTLS: true,
        tls: {
          rejectUnauthorized: false, // Set to true in production with valid certificates
        },
      }),
    })
    
    // Prepare email content with professional styling
    const emailSubject = `Portfolio inquiry from ${name}`
    
    // Escape HTML to prevent XSS
    const escapeHtml = (text: string) => {
      const map: { [key: string]: string } = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }
      return text.replace(/[&<>"']/g, m => map[m])
    }
    
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safePhone = phone ? escapeHtml(phone) : 'Not provided'
    const safeBudget = budget ? escapeHtml(budget) : 'Not specified'
    const safeMessage = message
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>')
      .trim()
    
    const emailHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Contact Inquiry</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">
                📧 New Contact Inquiry
              </h1>
              <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 14px; opacity: 0.9;">
                Contact Form Submission
              </p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 30px;">
              <!-- Contact Information Card -->
              <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin-bottom: 25px; border-radius: 4px;">
                <h2 style="margin: 0 0 15px 0; color: #333333; font-size: 18px; font-weight: 600;">
                  👤 Contact Information
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #666666; font-size: 14px; width: 120px;"><strong>Name:</strong></td>
                    <td style="padding: 8px 0; color: #333333; font-size: 14px;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #666666; font-size: 14px;"><strong>Email:</strong></td>
                    <td style="padding: 8px 0; color: #333333; font-size: 14px;">
                      <a href="mailto:${safeEmail}" style="color: #667eea; text-decoration: none;">${safeEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #666666; font-size: 14px;"><strong>Phone:</strong></td>
                    <td style="padding: 8px 0; color: #333333; font-size: 14px;">
                      ${safePhone !== 'Not provided' ? `<a href="tel:${safePhone}" style="color: #667eea; text-decoration: none;">${safePhone}</a>` : '<span style="color: #999999;">Not provided</span>'}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #666666; font-size: 14px;"><strong>Budget:</strong></td>
                    <td style="padding: 8px 0; color: #333333; font-size: 14px;">
                      ${safeBudget !== 'Not specified' ? `<span style="background-color: #e8f5e9; color: #2e7d32; padding: 4px 8px; border-radius: 4px; font-weight: 500;">${safeBudget}</span>` : '<span style="color: #999999;">Not specified</span>'}
                    </td>
                  </tr>
                </table>
              </div>
              
              <!-- Message Card -->
              <div style="background-color: #ffffff; border: 1px solid #e0e0e0; padding: 20px; margin-bottom: 25px; border-radius: 4px;">
                <h2 style="margin: 0 0 15px 0; color: #333333; font-size: 18px; font-weight: 600;">
                  💬 Message
                </h2>
                <div style="color: #333333; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${safeMessage}</div>
              </div>
              
              <!-- Metadata -->
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 4px; margin-top: 20px;">
                <table role="presentation" style="width: 100%; border-collapse: collapse; font-size: 12px; color: #666666;">
                  <tr>
                    <td style="padding: 4px 0; color: #999999;">
                      <strong>Received:</strong> ${new Date().toLocaleString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric', 
                        hour: '2-digit', 
                        minute: '2-digit',
                        timeZoneName: 'short'
                      })}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 4px 0; color: #999999;">
                      <strong>Host:</strong> ${host || 'unknown'}
                    </td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #e0e0e0;">
              <p style="margin: 0; color: #999999; font-size: 12px;">
                This email was sent from the Portfolio contact form.<br>
                You can reply directly to this email to respond to ${safeName}.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `
    
    const emailText = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 NEW CONTACT INQUIRY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 CONTACT INFORMATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name:    ${name}
Email:   ${email}
Phone:   ${phone || 'Not provided'}
Budget:  ${budget || 'Not specified'}

💬 MESSAGE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${message}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 METADATA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Received: ${new Date().toLocaleString('en-US', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric', 
  hour: '2-digit', 
  minute: '2-digit',
  timeZoneName: 'short'
})}
Host: ${host || 'unknown'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This email was sent from the Portfolio contact form.
You can reply directly to this email to respond to ${name}.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `
    
    // Send email via SMTP
    // For Gmail, "from" must be the authenticated user, but we can set replyTo to the actual sender
    const info = await transporter.sendMail({
      from: `"${name}" <${smtpUser}>`, // Must use authenticated email for Gmail
      to: smtpTo,
      replyTo: email, // This allows replying directly to the form submitter
      subject: emailSubject,
      text: emailText,
      html: emailHtml,
    })
    
    // Send auto-reply to the form submitter
    try {
      const autoReplySubject = `Thank you for contacting us, ${name}!`
      const autoReplyHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank You</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">
                ✅ Thank You!
              </h1>
              <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 14px; opacity: 0.9;">
                We've received your inquiry
              </p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; color: #333333; font-size: 16px; line-height: 1.6;">
                Dear ${safeName},
              </p>
              
              <p style="margin: 0 0 20px 0; color: #333333; font-size: 15px; line-height: 1.6;">
                Thank you for reaching out to us! We have successfully received your inquiry and our team will review it shortly.
              </p>
              
              <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 0 0 8px 0; color: #666666; font-size: 13px; font-weight: 600;">📋 Your Inquiry Details:</p>
                <p style="margin: 4px 0; color: #333333; font-size: 14px;"><strong>Email:</strong> ${safeEmail}</p>
                ${safePhone !== 'Not provided' ? `<p style="margin: 4px 0; color: #333333; font-size: 14px;"><strong>Phone:</strong> ${safePhone}</p>` : ''}
                ${safeBudget !== 'Not specified' ? `<p style="margin: 4px 0; color: #333333; font-size: 14px;"><strong>Budget:</strong> ${safeBudget}</p>` : ''}
              </div>
              
              <!-- User's Message -->
              <div style="background-color: #ffffff; border: 1px solid #e0e0e0; padding: 20px; margin: 20px 0; border-radius: 4px;">
                <h2 style="margin: 0 0 15px 0; color: #333333; font-size: 18px; font-weight: 600;">
                  💬 Your Message
                </h2>
                <div style="color: #333333; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${safeMessage}</div>
              </div>
              
              <p style="margin: 20px 0; color: #333333; font-size: 15px; line-height: 1.6;">
                We typically respond within <strong>24 hours</strong> during business days. If your inquiry is urgent, please feel free to contact us directly.
              </p>
              
              <p style="margin: 20px 0 0 0; color: #333333; font-size: 15px; line-height: 1.6;">
                Best regards,<br>
                <strong>Portfolio Inquiry Team</strong>
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #e0e0e0;">
              <p style="margin: 0; color: #999999; font-size: 12px;">
                This is an automated confirmation email. Please do not reply to this message.<br>
                If you have any questions, please contact us at <a href="mailto:${smtpTo}" style="color: #667eea; text-decoration: none;">${smtpTo}</a>
              </p>
              <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e0e0e0; font-size: 11px; color: #999999;">
                <p style="margin: 4px 0;"><strong>Received:</strong> ${new Date().toLocaleString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric', 
                  hour: '2-digit', 
                  minute: '2-digit',
                  timeZoneName: 'short'
                })}</p>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `
      
      const autoReplyText = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ THANK YOU FOR CONTACTING US!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear ${name},

Thank you for reaching out to us! We have successfully received your inquiry and our team will review it shortly.

📋 Your Inquiry Details:
Email:   ${email}
${phone && phone !== 'Not provided' ? `Phone:   ${phone}\n` : ''}${budget && budget !== 'Not specified' ? `Budget:  ${budget}\n` : ''}

💬 Your Message:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${message}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
We typically respond within 24 hours during business days. If your inquiry is urgent, please feel free to contact us directly.

Best regards,
Portfolio Inquiry Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an automated confirmation email. Please do not reply to this message.
If you have any questions, please contact us at ${smtpTo}

Received: ${new Date().toLocaleString('en-US', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric', 
  hour: '2-digit', 
  minute: '2-digit',
  timeZoneName: 'short'
})}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      `
      
      const autoReplyInfo = await transporter.sendMail({
        from: `"Portfolio Inquiry Team" <${smtpUser}>`,
        to: email, // Send to the form submitter
        subject: autoReplySubject,
        text: autoReplyText,
        html: autoReplyHtml,
      })
      
    } catch (autoReplyError: any) {
      // Log error but don't fail the main request
      console.error('⚠️ Failed to send auto-reply (main email was sent successfully):', autoReplyError.message)
    }
    
    return NextResponse.json(
      { 
        success: true,
        message: 'Your message has been sent successfully! We will get back to you within 24 hours.',
        messageId: info.messageId,
        details: {
          recipient: smtpTo,
          subject: emailSubject,
          sentAt: new Date().toISOString(),
          sender: {
            name: name,
            email: email,
          },
        },
        nextSteps: 'You can also contact us directly via email if you prefer.',
      },
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )
    
  } catch (error: any) {
    console.error('❌ Contact form error:', error)
    
    // Provide user-friendly error messages
    let errorMessage = 'Unable to send your message. Please try again later.'
    
    if (error.message) {
      const lowerMessage = error.message.toLowerCase()
      if (lowerMessage.includes('invalid login') || lowerMessage.includes('authentication') || error.code === 'EAUTH') {
        errorMessage = 'Unable to send email. Please contact support if this issue persists.'
      } else if (lowerMessage.includes('connection timeout') || lowerMessage.includes('timeout')) {
        errorMessage = 'The request took too long. Please check your internet connection and try again.'
      } else if (lowerMessage.includes('network') || lowerMessage.includes('connection')) {
        errorMessage = 'Unable to connect to the email service. Please check your internet connection and try again.'
      } else {
        // Use the error message if it's already user-friendly, otherwise use generic message
        errorMessage = error.message.includes('Unable') || error.message.includes('Please') 
          ? error.message 
          : 'Unable to send your message. Please try again later.'
      }
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )
  }
}

