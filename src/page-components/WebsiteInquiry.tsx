'use client'

/**
 * Website Inquiry Page
 * SOLID: Single Responsibility - Only handles UI rendering
 * Clean Architecture: Presentation layer - delegates business logic to services
 */

import { useState, FormEvent, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { contactService } from '@/src/services/contactService'
import { subscriptionService } from '@/src/services/subscriptionService'
import { ContactFormData } from '@/src/domain/models'
import { EmailLink } from '@/src/components/ui/EmailLink'
import { SubscriptionWarning } from '@/src/components/ui/SubscriptionWarning'
import { BackToHomeButton } from '@/src/components/ui/BackToHomeButton'
import { usePortfolioData } from '@/src/contexts/PortfolioDataContext'
import { LoadingSpinner } from '@/src/components/ui/LoadingSpinner'

const formatDirectEmailDisplay = (email?: string) => {
  if (!email) return ''
  const trimmed = email.trim()
  if (!trimmed) return ''
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase()
}

const WebsiteInquiry = () => {
  const router = useRouter()
  const { headerData, headerLoading } = usePortfolioData()
  const contactConfig = contactService.getConfig();
  const directEmailInfo = contactConfig.adminEmail
    ? contactService.createMailtoInfo(contactConfig.adminEmail, 'Portfolio Inquiry')
    : null
  const formattedDirectEmail = directEmailInfo
    ? formatDirectEmailDisplay(directEmailInfo.email)
    : ''
  const subscriptionStatus = subscriptionService.getStatus();

  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    phone: '',
    message: '',
    budget: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState<{
    recipient?: string;
    message?: string;
  } | null>(null);

  // Redirect to home if no contact method is configured
  useEffect(() => {
    if (!contactConfig.hasContactMethod) {
      router.replace('/')
    }
  }, [contactConfig.hasContactMethod, router])

  // Don't render if redirecting
  if (!contactConfig.hasContactMethod) {
    return null;
  }

  // Show loading until header data is loaded (for navbar)
  // Simply check if headerLoading is false and headerData exists
  // The navbar can work with partial data, so we don't need to check for specific arrays
  if (headerLoading) {
    return <LoadingSpinner message="Loading..." fullScreen={true} />
  }
  
  // If headerLoading is false but no headerData, there was an error - still show the page
  // The navbar will handle missing data gracefully

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');
    setSuccessData(null);

    try {
      // Use backend API (SMTP/Nodemailer)
      if (contactConfig.apiUrl) {
        const response = await contactService.submitForm(contactConfig.apiUrl, formData);
        setSuccessData({
          recipient: response.details?.recipient,
          message: response.message,
        });
      } else {
        throw new Error('No contact method is configured. Please configure API URL.');
      }

      setSubmitStatus('success');
      setFormData({ name: '', email: '', phone: '', message: '', budget: '' });
    } catch (error: any) {
      console.error('Form submission error:', error);
      setSubmitStatus('error');
      setErrorMessage(
        error?.message || 'Failed to send message. Please try again later or contact us directly.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show expired subscription message
  if (subscriptionStatus.isExpired) {
    return (
      <div className="py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden pb-24 flex items-center justify-center min-h-[calc(100vh-5rem)]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass rounded-2xl shadow-2xl p-8 sm:p-10 border border-white/20 text-center">
            <div className="text-6xl mb-6">⏰</div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              Subscription Expired
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-red-400 to-orange-400 mx-auto rounded-full mb-6"></div>
            <p className="text-white/80 text-lg sm:text-xl mb-6">
              Your subscription has expired on <span className="font-semibold text-white">{subscriptionStatus.expiryDate}</span>
            </p>
            <p className="text-white/70 text-base mb-8">
              To continue using this service, please renew your subscription or contact support for assistance.
            </p>
            
            {contactConfig.adminEmail && (
              <div className="bg-gradient-to-br from-red-500/20 to-orange-500/20 rounded-xl p-6 mb-6 border border-red-400/30 backdrop-blur-sm">
                <p className="text-white/90 text-sm mb-4 font-medium">📧 Contact Support:</p>
                <EmailLink
                  emailInfo={contactService.createMailtoInfo(contactConfig.adminEmail, 'Subscription Renewal Inquiry')}
                  className="text-xl sm:text-2xl font-bold"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const hasApiUrl = contactService.hasApiUrl(contactConfig);
  const showForm = hasApiUrl || contactConfig.adminEmail;

  return (
    <div className="py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <SubscriptionWarning status={subscriptionStatus} variant="banner" />

        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 break-words px-2 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            Create Your Dream Portfolio
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full mb-4"></div>
          <p className="text-white/90 text-lg sm:text-xl font-medium">
            {hasApiUrl ? "Let's bring your vision to life ✨" : "Ready to stand out? Let's talk 🚀"}
          </p>
        </div>

        <div className="glass rounded-2xl shadow-2xl p-6 sm:p-8 lg:p-10 border border-white/20">
          {!hasApiUrl && contactConfig.adminEmail ? (
            <EmailOnlyView adminEmail={contactConfig.adminEmail} />
          ) : !showForm ? (
            <ContactNotAvailableView />
          ) : submitStatus === 'success' ? (
            <SuccessView 
              adminEmail={contactConfig.adminEmail} 
              recipient={successData?.recipient}
              message={successData?.message}
            />
          ) : (
            <ContactForm
              formData={formData}
              isSubmitting={isSubmitting}
              submitStatus={submitStatus}
              errorMessage={errorMessage}
              onChange={handleChange}
              onSubmit={handleSubmit}
            />
          )}
        </div>

        <div className="mt-8 space-y-4">
          {hasApiUrl && (
            <div className="text-center">
              <p className="text-white/60 text-sm">⚡ Quick response guaranteed within 24 hours</p>
            </div>
          )}
          
          {directEmailInfo && (
            <div className="bg-gradient-to-br from-purple-500/20 via-pink-500/20 to-purple-500/20 rounded-2xl p-6 border border-purple-400/30 backdrop-blur-sm">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                    📮
                  </div>
                  <div className="text-left">
                    <p className="text-xs uppercase tracking-widest text-white/70">Prefer Email?</p>
                    <p className="text-white text-lg font-semibold">
                      Reach out directly anytime
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-white/5 p-4 text-center">
                  <p className="text-white/90 text-sm font-medium">Direct Inbox</p>
                  <EmailLink
                    emailInfo={directEmailInfo}
                    underline={false}
                    className="text-xl font-semibold text-purple-100 break-all"
                  >
                    {formattedDirectEmail || directEmailInfo.email}
                  </EmailLink>
                </div>

                <div className="grid gap-3 text-left text-white/80 text-xs sm:grid-cols-1">
                  <p className="flex items-start gap-2">
                    <span>📝</span>
                    Share a quick brief, timeline, and must-have features.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Sub-components for better organization
const EmailOnlyView = ({ adminEmail }: { adminEmail: string }) => (
  <div className="text-center py-8">
    <div className="text-6xl mb-4 animate-bounce">📧</div>
    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
      Let's Build Something Amazing
    </h2>
    <p className="text-white/80 text-base mb-8">
      Send us an email and we'll get back to you within 24 hours
    </p>
    
    <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-8 mb-6 border border-purple-400/30 backdrop-blur-sm">
      <p className="text-white/90 text-sm mb-4 font-medium">📬 Contact Us:</p>
      <EmailLink
        emailInfo={contactService.createMailtoInfo(adminEmail)}
        className="text-xl sm:text-2xl font-bold"
      />
    </div>

    <div className="bg-white/5 rounded-xl p-5 mb-6 border border-white/10">
      <h3 className="text-white font-semibold mb-3 text-sm">💡 Quick Tips:</h3>
      <div className="text-white/80 text-xs sm:text-sm space-y-1 text-left">
        <p>• Include your name, project goals, and timeline</p>
        <p>• Mention your budget range (if you have one)</p>
        <p>• Share any specific features or requirements</p>
      </div>
    </div>

    <BackToHomeButton />
  </div>
);

const ContactNotAvailableView = () => (
  <div className="text-center py-8">
    <div className="text-6xl mb-4">⚠️</div>
    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
      Contact Not Available
    </h2>
    <p className="text-white/80 text-base mb-6">
      Contact form is not configured. Please check the configuration.
    </p>
    <BackToHomeButton />
  </div>
);

const SuccessView = ({ adminEmail, recipient, message }: { adminEmail?: string; recipient?: string; message?: string }) => (
  <div className="text-center py-8">
    <div className="text-6xl mb-4 animate-bounce">🎉</div>
    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
      Message Sent Successfully!
    </h2>
    <p className="text-white/80 text-base mb-4">
      {message || "Your inquiry has been received. We'll get back to you within 24 hours."}
    </p>
    
    {recipient && (
      <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-4 mb-4 border border-blue-400/30 backdrop-blur-sm">
        <p className="text-white/90 text-xs mb-2 font-medium">📬 Email sent to:</p>
        <p className="text-white text-sm font-semibold break-all">{recipient}</p>
      </div>
    )}
    
    <BackToHomeButton />
  </div>
);

interface ContactFormProps {
  formData: ContactFormData;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  errorMessage: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

const ContactForm = ({ formData, isSubmitting, submitStatus, errorMessage, onChange, onSubmit }: ContactFormProps) => (
  <form id="inquiry-form" onSubmit={onSubmit} className="space-y-6">
    <div>
      <label htmlFor="name" className="block text-white/90 font-medium mb-2 text-sm sm:text-base">
        Name <span className="text-red-400">*</span>
      </label>
      <input
        type="text"
        id="name"
        name="name"
        value={formData.name}
        onChange={onChange}
        required
        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
        placeholder="Your full name"
      />
    </div>

    <div>
      <label htmlFor="email" className="block text-white/90 font-medium mb-2 text-sm sm:text-base">
        Email <span className="text-red-400">*</span>
      </label>
      <input
        type="email"
        id="email"
        name="email"
        value={formData.email}
        onChange={onChange}
        required
        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
        placeholder="your.email@example.com"
      />
    </div>

    <div>
      <label htmlFor="phone" className="block text-white/90 font-medium mb-2 text-sm sm:text-base">
        Phone Number <span className="text-red-400">*</span>
      </label>
      <input
        type="tel"
        id="phone"
        name="phone"
        value={formData.phone}
        onChange={onChange}
        required
        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
        placeholder="+1 (555) 123-4567"
      />
    </div>

    <div>
      <label htmlFor="budget" className="block text-white/90 font-medium mb-2 text-sm sm:text-base">
        Budget Range <span className="text-red-400">*</span>
      </label>
      <select
        id="budget"
        name="budget"
        value={formData.budget}
        onChange={onChange}
        required
        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
      >
        <option value="">Select budget range</option>
        <option value="Under $500">Under $500</option>
        <option value="$500 - $1,000">$500 - $1,000</option>
        <option value="$1,000 - $2,500">$1,000 - $2,500</option>
        <option value="$2,500 - $5,000">$2,500 - $5,000</option>
        <option value="$5,000 - $10,000">$5,000 - $10,000</option>
        <option value="Above $10,000">Above $10,000</option>
        <option value="Not sure yet">Not sure yet</option>
      </select>
    </div>

    <div>
      <label htmlFor="message" className="block text-white/90 font-medium mb-2 text-sm sm:text-base">
        Message <span className="text-red-400">*</span>
      </label>
      <textarea
        id="message"
        name="message"
        value={formData.message}
        onChange={onChange}
        required
        rows={6}
        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
        placeholder="Share your vision, timeline, and any questions..."
      />
    </div>

    {submitStatus === 'error' && (
      <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4">
        <p className="text-red-200 text-sm">{errorMessage}</p>
      </div>
    )}

    <div className="flex flex-col sm:flex-row gap-4">
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Sending...
          </span>
        ) : (
          'Send Message'
        )}
      </button>
      <BackToHomeButton
        to="/"
        className="flex-1 sm:flex-initial bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/30"
        show={true}
      />
    </div>
  </form>
);

export default WebsiteInquiry;
