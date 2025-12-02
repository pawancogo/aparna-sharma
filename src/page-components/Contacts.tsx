import { Contact } from '@/src/types';
import { filterActiveRows } from '@/src/utils/filterUtils';
import { getContactData, safeArray } from '@/src/utils/dataFallbacks';
import { fieldFormattingService } from '@/src/services/fieldFormattingService';
import { EmptyState } from '@/src/components/ui/EmptyState';

interface ContactsProps {
  data: Contact[];
}

// Transform contacts from sheet to usable format - dynamic based on sheet structure
// Supports both Entity/Value format and Column-based format
const transformContacts = (contacts: Contact[]) => {
  // Filter to show only active rows
  const activeData = filterActiveRows(safeArray<Contact>(contacts));
  
  if (activeData.length === 0) return [];
  
  // Check if contacts are in Entity/Value format
  const firstRow = activeData[0];
  const hasEntityColumn = 'Entity' in firstRow || 'entity' in firstRow;
  const hasValueColumn = 'value' in firstRow || 'Value' in firstRow;
  
  if (hasEntityColumn && hasValueColumn) {
    // Entity/Value format - transform to object first
    const contactObj: any = {};
    activeData.forEach((row: any) => {
      const entity = (row.Entity || row.entity || '').toString().trim();
      const value = (row.value || row.Value || '').toString().trim();
      if (entity && value) {
        contactObj[entity] = value;
      }
    });
    
    // Convert to contact items array
    return Object.entries(contactObj)
      .filter(([key]) => key.toLowerCase() !== 'active')
      .map(([key, value]) => {
        const contactData = getContactData({ Name: key, Value: value as string });
        return buildContactItem(contactData);
      })
      .filter(item => item.value);
  }
  
  // Check if contacts are in new format (has 'name' and 'value' columns)
  const isNewFormat = 'name' in firstRow || 'Name' in firstRow || 'Type' in firstRow || 'type' in firstRow;
  
  if (isNewFormat) {
    // New format: name/value/Type/Active/icon - return array of contact items
    return activeData.map((row: any) => {
      const contactData = getContactData(row);
      return buildContactItem(contactData);
    }).filter(item => item.value && item.label);
  } else {
    // Old format: columns as keys - convert to new format
    const contact = activeData[0] || {};
    const contactItems: Array<{ label: string; value: string; icon: string; link: string | null }> = [];
    
    // Common contact fields - support all variations
    const fieldMappings: Record<string, string[]> = {
      email: ['email', 'Email', 'EMAIL', 'e-mail', 'E-mail'],
      phone: ['phone', 'Phone', 'PHONE', 'mobile', 'Mobile', 'telephone', 'Telephone'],
      github: ['github', 'GitHub', 'GITHUB', 'git', 'Git'],
      linkedin: ['linkedin', 'LinkedIn', 'LINKEDIN', 'linked_in', 'Linked_In'],
      portfolio: ['portfolio', 'Portfolio', 'PORTFOLIO', 'website', 'Website', 'site', 'Site'],
      location: ['location', 'Location', 'LOCATION', 'address', 'Address', 'addr', 'Addr'],
      twitter: ['twitter', 'Twitter', 'TWITTER', 'x', 'X'],
      instagram: ['instagram', 'Instagram', 'INSTAGRAM', 'ig', 'IG'],
    };
    
    Object.entries(fieldMappings).forEach(([field, variations]) => {
      for (const variation of variations) {
        const value = contact[variation];
        if (value && value.toString().trim()) {
          const contactData = getContactData({ Name: field, Value: value.toString().trim() });
          contactItems.push(buildContactItem(contactData));
          break; // Found it, move to next field
        }
      }
    });
    
    return contactItems;
  }
};

// Helper to build contact item with link detection
function buildContactItem(contactData: ReturnType<typeof getContactData>) {
  const value = contactData.value;
      const isEmail = value && value.includes('@');
      const isPhone = value && /^[\d\s\-\+\(\)]+$/.test(value);
      
      let link: string | null = null;
      if (isEmail) {
        link = `mailto:${value}`;
      } else if (isPhone) {
        link = `tel:${value}`;
      } else if (value && (value.startsWith('http://') || value.startsWith('https://'))) {
        link = value;
      }
      
      return {
    label: fieldFormattingService.toTitleCase(contactData.name),
        value: value,
    icon: contactData.icon,
        link: link,
      };
}

const Contacts = ({ data }: ContactsProps) => {
  const contactItems = transformContacts(data || [])
  
  if (!contactItems || contactItems.length === 0) {
    return (
      <EmptyState
        icon="📬"
        message="No contact information available."
        subMessage={data ? `Data received: ${data.length} items` : 'No data available'}
      />
    );
  }

  // Get default emoji based on label
  const getDefaultIcon = (label: string): string => {
    const labelLower = label.toLowerCase();
    if (labelLower === 'email' || labelLower.includes('mail')) return '📧';
    if (labelLower === 'phone' || labelLower.includes('phone') || labelLower.includes('mobile')) return '📱';
    if (labelLower === 'location' || labelLower.includes('location') || labelLower.includes('address')) return '📍';
    if (labelLower === 'github' || labelLower.includes('github')) return '</>';
    if (labelLower === 'linkedin' || labelLower.includes('linkedin')) return '💼';
    if (labelLower === 'portfolio' || labelLower.includes('portfolio') || labelLower.includes('website')) return '🌐';
    if (labelLower === 'twitter' || labelLower.includes('twitter') || labelLower.includes('x')) return '🐦';
    if (labelLower === 'instagram' || labelLower.includes('instagram') || labelLower.includes('ig')) return '📷';
    return '📄';
  };

  // Render icon - Use sheet icon if available, otherwise use default emoji
  const renderIcon = (item: { label: string; icon: string }) => {
    // Priority 1: Use icon from sheet if available
    if (item.icon && item.icon.trim()) {
      return <span className="text-2xl">{item.icon}</span>;
    }
    
    // Priority 2: Use default emoji based on label
    return <span className="text-2xl">{getDefaultIcon(item.label)}</span>;
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 break-words px-2">Get In Touch</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
          <p className="text-white/80 mt-4 sm:mt-6 text-sm sm:text-base lg:text-lg px-4">
            Feel free to reach out if you'd like to connect or collaborate!
          </p>
        </div>

        <div className="glass rounded-3xl shadow-2xl p-4 sm:p-6 lg:p-8 xl:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {contactItems.map((item, index) => (
              <div
                key={index}
                className={`bg-white/5 rounded-xl p-4 sm:p-6 border border-white/10 card-hover ${
                  item.link ? 'cursor-pointer hover:bg-white/10' : ''
                }`}
              >
                {item.link ? (
                  <a
                    href={item.link}
                    target={item.link.startsWith('http') ? '_blank' : '_self'}
                    rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="flex items-center gap-3 sm:gap-4 group"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center flex-shrink-0">
                      <span className="text-xl sm:text-2xl">{renderIcon(item)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-white/60 mb-1">{item.label}</p>
                      <p className="text-white font-medium text-sm sm:text-base truncate break-all group-hover:text-purple-300 transition-colors">
                        {item.value}
                      </p>
                    </div>
                    {item.link && (
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 text-white/40 group-hover:text-white transition-colors flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    )}
                  </a>
                ) : (
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center flex-shrink-0">
                      <span className="text-xl sm:text-2xl">{renderIcon(item)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-white/60 mb-1">{item.label}</p>
                      <p className="text-white font-medium text-sm sm:text-base break-words">{item.value}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contacts;
