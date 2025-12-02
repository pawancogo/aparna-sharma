/**
 * Service Layer - Contact Form Business Logic
 * SOLID: Single Responsibility - Handles contact form business logic
 * Clean Architecture: Service layer
 */

import { getOptionalEnvVar } from '../utils/envUtils';
import { ContactConfig, EmailInfo, ContactFormData } from '../domain/models';

class ContactService {
  /**
   * Get portal identifier (which app this is)
   * Can be overridden via NEXT_PUBLIC_PORTAL_NAME env var
   * Default: 'portfolio'
   */
  getPortalName(): string {
    return getOptionalEnvVar('NEXT_PUBLIC_PORTAL_NAME') || 
           getOptionalEnvVar('PORTAL_NAME') || 
           'portfolio';
  }

  /**
   * Get contact configuration
   */
  getConfig(): ContactConfig {
    // On client-side, explicitly check NEXT_PUBLIC_ADMIN_EMAIL first, then ADMIN_EMAIL
    // On server-side, check ADMIN_EMAIL
    let adminEmail: string | undefined
    if (typeof window !== 'undefined') {
      // Client-side: check NEXT_PUBLIC_ADMIN_EMAIL first
      adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || process.env.ADMIN_EMAIL
    } else {
      // Server-side: check ADMIN_EMAIL
      adminEmail = process.env.ADMIN_EMAIL || process.env.NEXT_PUBLIC_ADMIN_EMAIL
    }
    
    // Clean up the value
    if (adminEmail) {
      adminEmail = adminEmail.trim()
      if (adminEmail === '') {
        adminEmail = undefined
      }
    }
    
    // Always use internal API endpoint (handled internally, no env var needed)
    const apiUrl = '/api/send-email'
    
    return {
      adminEmail,
      apiUrl,
      hasContactMethod: !!(adminEmail || apiUrl),
    };
  }

  /**
   * Check if contact form should be shown
   */
  shouldShowForm(config: ContactConfig): boolean {
    return config.hasContactMethod;
  }

  /**
   * Check if API submission is available
   */
  hasApiUrl(config: ContactConfig): boolean {
    return !!config.apiUrl;
  }


  /**
   * Create mailto link info
   */
  createMailtoInfo(email: string, subject: string = 'Portfolio Inquiry'): EmailInfo {
    return {
      email,
      subject,
    };
  }

  /**
   * Build mailto URL
   */
  buildMailtoUrl(info: EmailInfo): string {
    return `mailto:${info.email}?subject=${encodeURIComponent(info.subject)}`;
  }

  /**
   * Submit contact form via API (backend proxy)
   * Uses SMTP/Nodemailer on the backend
   * @returns API response data including recipient email and details
   */
  async submitForm(apiUrl: string, formData: ContactFormData, portal?: string): Promise<{
    success: boolean;
    message: string;
    messageId?: string;
    details?: {
      recipient: string;
      subject: string;
      sentAt: string;
      sender: {
        name: string;
        email: string;
      };
    };
    nextSteps?: string;
  }> {
    if (!apiUrl) {
      throw new Error('API URL is not configured.');
    }

    const portalName = formData.portal || portal || this.getPortalName();
    const host = typeof window !== 'undefined' 
      ? window.location.hostname || window.location.host || 'unknown'
      : 'unknown';

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || 'Not provided',
        message: formData.message,
        budget: formData.budget || 'Not specified',
        portal: portalName,
        host: host,
      }),
    });

    const responseData = await response.json().catch(() => ({ 
      success: false, 
      error: 'Failed to parse response' 
    }));

    if (!response.ok || !responseData.success) {
      throw new Error(responseData.error || 'Failed to send message');
    }

    return responseData;
  }
}

export const contactService = new ContactService();
