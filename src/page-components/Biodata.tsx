/**
 * Biodata Page Component
 * SOLID: Single Responsibility - Only handles UI rendering
 * Clean Architecture: Presentation layer - delegates business logic to services
 */

import { filterActiveRows } from '@/src/utils/filterUtils';
import { errorDisplayService } from '@/src/services/errorDisplayService';
import { fieldFormattingService } from '@/src/services/fieldFormattingService';
import { biodataService } from '@/src/services/biodataService';
import { ErrorDisplay } from '@/src/components/ui/ErrorDisplay';

interface BiodataProps {
  data: any[];
  error?: string;
}

const Biodata = ({ data, error }: BiodataProps) => {
  // Display error if present
  if (error) {
    return <ErrorDisplay error={error} sheetName="bio_data" />;
  }
  
  // Ensure data is an array
  const safeData = Array.isArray(data) ? data : [];
  
  // Filter to show only active rows
  const activeData = filterActiveRows(safeData);
  
  if (!activeData || activeData.length === 0) {
    return (
      <div className="min-h-screen py-20 relative z-10 flex items-center justify-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="glass rounded-3xl shadow-2xl p-12">
            <div className="text-6xl mb-6">📋</div>
            <h2 className="text-3xl font-bold text-white mb-4">Biodata Not Found</h2>
            <p className="text-white/70 text-lg mb-2">
              No biodata information is available at this time.
            </p>
            <p className="text-white/60 text-sm">
              Please check if the bio_data sheet exists in your Google Sheets and contains data.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Group fields by section using service
  const sections = biodataService.groupBySection(activeData);

  // Check if there are any sections with actual data
  const hasValidData = Array.from(sections.values()).some(fields => 
    fields.length > 0 && fields.some(field => !fieldFormattingService.shouldExcludeField(field.key))
  );

  if (!hasValidData) {
    return (
      <div className="min-h-screen py-20 relative z-10 flex items-center justify-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="glass rounded-3xl shadow-2xl p-12">
            <div className="text-6xl mb-6">📋</div>
            <h2 className="text-3xl font-bold text-white mb-4">Biodata Not Found</h2>
            <p className="text-white/70 text-lg mb-2">
              No biodata information is available at this time.
            </p>
            <p className="text-white/60 text-sm">
              Please check if the bio_data sheet exists in your Google Sheets and contains valid biodata information.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Helper component for info cards
  const InfoCard = ({ title, children, icon }: { title: string; children: React.ReactNode; icon?: string }) => (
    <div className="bg-white/5 rounded-xl p-6 border border-white/10">
      <div className="flex items-center mb-4">
        {icon && <span className="text-2xl mr-3">{icon}</span>}
        <h3 className="text-xl font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );

  // Helper component for info row
  const InfoRow = ({ label, value }: { label: string; value: string }) => {
    const lowerLabel = label.toLowerCase();
    
    // Handle siblings - show count
    if (lowerLabel.includes('sibling')) {
      const formatted = biodataService.formatSiblings(value);
      if (!formatted) return null;
      return (
        <div className="mb-3 last:mb-0">
          <span className="text-white/60 text-sm font-medium">{label}:</span>
          <span className="text-white/90 ml-2">{formatted}</span>
        </div>
      );
    }

    // Handle qualifications - check if it's a header or data row
    if (lowerLabel.includes('qualification')) {
      if (biodataService.isQualificationHeader(value)) {
        return null; // Header, don't show as regular field
      }
      
      const parsed = biodataService.parseQualification(value);
      if (parsed) {
        const detailsParts = parsed.details.split(',').map(d => d.trim());
        return (
          <div className="mb-3 last:mb-0">
            <div className="flex items-start gap-2">
              <span className="text-white/60 text-sm font-medium min-w-[60px]">{parsed.level}:</span>
              <div className="flex-1 text-white/90 text-sm">
                {detailsParts.map((part, idx) => (
                  <span key={idx}>
                    {part}
                    {idx < detailsParts.length - 1 && <span className="text-white/40 mx-1">•</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      }
    }

    // For height and weight, show blank if not provided but still display the field
    if (lowerLabel.includes('height') || lowerLabel.includes('weight')) {
      return (
        <div className="mb-3 last:mb-0">
          <span className="text-white/60 text-sm font-medium">{label}:</span>
          <span className="text-white/90 ml-2">{value || '—'}</span>
        </div>
      );
    }

    // Default display - skip if no value
    if (!value) return null;
    
    return (
      <div className="mb-3 last:mb-0">
        <span className="text-white/60 text-sm font-medium">{label}:</span>
        <span className="text-white/90 ml-2">{value}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl lg:text-6xl font-extrabold text-white mb-4">Biodata</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-8">
          {Array.from(sections.entries()).map(([sectionName, fields]) => {
            // Filter out profile-related fields
            const validFields = fields.filter(field => !fieldFormattingService.shouldExcludeField(field.key));
            
            // Separate qualification fields from regular fields
            const qualificationFields = validFields.filter(field => 
              fieldFormattingService.formatFieldName(field.key).toLowerCase().includes('qualification')
            );
            const regularFields = validFields.filter(field => 
              !fieldFormattingService.formatFieldName(field.key).toLowerCase().includes('qualification')
            );
            
            // Find qualification header and data rows
            const qualificationHeader = qualificationFields.find(field => 
              biodataService.isQualificationHeader(field.value)
            );
            const qualificationRows = qualificationFields
              .filter(field => !biodataService.isQualificationHeader(field.value))
              .map(field => biodataService.parseQualification(field.value))
              .filter((parsed): parsed is { level: string; details: string } => parsed !== null);
            
            const hasQualificationTable = qualificationHeader && qualificationRows.length > 0;
            
            if (validFields.length === 0) return null;
            
            return (
              <InfoCard 
                key={sectionName} 
                title={sectionName} 
                icon={biodataService.getSectionIcon(sectionName)}
              >
                {/* Regular fields */}
                {regularFields.length > 0 && (
                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    {regularFields.map((field, index) => (
                      <InfoRow 
                        key={`${field.key}-${index}`}
                        label={fieldFormattingService.formatFieldName(field.key)} 
                        value={field.value} 
                      />
                    ))}
                  </div>
                )}
                
                {/* Qualification table */}
                {hasQualificationTable && (
                  <div className="mt-6">
                    <h4 className="text-white/80 font-semibold mb-3 text-sm">
                      {fieldFormattingService.formatFieldName(qualificationFields[0]?.key || 'Qualification')}
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b border-white/20">
                            <th className="text-left py-2 px-3 text-white/70 text-xs font-semibold">
                              Level
                            </th>
                            {qualificationHeader.value.split(',').map((header, idx) => (
                              <th 
                                key={idx}
                                className="text-left py-2 px-3 text-white/70 text-xs font-semibold"
                              >
                                {header.trim()}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {qualificationRows.map((row, idx) => {
                            const details = row.details.split(',').map(d => d.trim());
                            return (
                              <tr key={idx} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                                <td className="py-2 px-3 text-white/90 text-sm font-medium">
                                  {row.level}
                                </td>
                                {details.map((detail, detailIdx) => (
                                  <td key={detailIdx} className="py-2 px-3 text-white/80 text-sm">
                                    {detail}
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                
                {/* Show qualification fields as regular rows if not in table format */}
                {!hasQualificationTable && qualificationFields.length > 0 && (
                  <div className="grid md:grid-cols-2 gap-4">
                    {qualificationFields.map((field, index) => (
                      <InfoRow 
                        key={`${field.key}-${index}`}
                        label={fieldFormattingService.formatFieldName(field.key)} 
                        value={field.value} 
                      />
                    ))}
                  </div>
                )}
              </InfoCard>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Biodata;
