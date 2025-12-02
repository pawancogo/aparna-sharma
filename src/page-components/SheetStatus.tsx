'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { apiService } from '@/src/services/apiService'
import { formatForDisplay } from '@/src/services/routingService'
import { EmptyState } from '@/src/components/ui/EmptyState'
import { LoadingSpinner } from '@/src/components/ui/LoadingSpinner'

interface SheetStatus {
  sheetName: string;
  status: 'valid' | 'error' | 'missing';
  rowCount?: number;
  columnCount?: number;
  columnNames?: string[];
  error?: string;
}

interface SheetStatusResponse {
  overallStatus: 'healthy' | 'has_errors' | 'has_missing';
  totalSheets: number;
  validSheets: number;
  errorSheets: number;
  missingSheets: number;
  sheets: SheetStatus[];
  timestamp: string;
}

const SheetStatus = () => {
  const [status, setStatus] = useState<SheetStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const sheetNames = ['About', 'Skills', 'Experience', 'Projects', 'Achievements', 'Contacts', 'Services', 'Biodata', 'Meta'];
        const sheets: SheetStatus[] = [];

        for (const sheetName of sheetNames) {
          try {
            // Fetch sheet data via API (server-side fetches sheet, keeps ID secure)
            const data = await apiService.fetchSheet(sheetName);
            
            
            // Check if the data itself contains error information
            if (data && Array.isArray(data) && data.length > 0) {
              // Check if first row contains error indicators (error response parsed as data)
              const firstRow = data[0];
              const firstRowString = JSON.stringify(firstRow).toLowerCase();
              
              // Check for error response structure (has 'error' field and 'details' field)
              // This catches cases where Google Sheets API error is parsed as data
              const isErrorResponse = (firstRow.error !== undefined && 
                                      (firstRow.details !== undefined || firstRow.isExpected !== undefined)) ||
                                     firstRow.error === 'ERROR_BAD_REQUEST' ||
                                     firstRow.error === 'ERROR_NOT_FOUND' ||
                                     firstRow.error === 'ERROR_ACCESS_DENIED';
              
              // Check for error patterns in the data
              const hasErrorPattern = firstRowString.includes('error') || 
                                     firstRowString.includes('bad request') ||
                                     firstRowString.includes('not found') ||
                                     firstRowString.includes('access denied') ||
                                     firstRowString.includes('error_bad_request');
              
              // If it looks like an error response (error structure or error keywords with few columns)
              if (isErrorResponse || (hasErrorPattern && Object.keys(firstRow).length <= 5)) {
                const errorMsg = firstRow.details?.title || 
                               firstRow.details?.detail || 
                               firstRow.error ||
                               firstRow.message ||
                               'Error response detected in sheet data';
                sheets.push({
                  sheetName,
                  status: 'error',
                  error: String(errorMsg),
                  rowCount: 0,
                  columnCount: 0,
                  columnNames: []
                });
                continue;
              }
              
              const columns = Object.keys(data[0] || {});
              
              // Validate data - check for common issues
              let hasErrors = false;
              let errorMessage = '';
              
              if (columns.length === 0) {
                hasErrors = true;
                errorMessage = 'Sheet has no columns';
              } else if (data.some((row: any) => !row || Object.keys(row).length === 0)) {
                hasErrors = true;
                errorMessage = 'Sheet contains empty or invalid rows';
              }
              
              sheets.push({
                sheetName,
                status: hasErrors ? 'error' : 'valid',
                rowCount: data.length,
                columnCount: columns.length,
                columnNames: columns,
                error: hasErrors ? errorMessage : undefined
              });
            } else {
              sheets.push({
                sheetName,
                status: 'missing',
                rowCount: 0,
                columnCount: 0,
                columnNames: []
              });
            }
          } catch (err) {
            let errorMessage = 'Unknown error';
            
            if (err instanceof Error) {
              errorMessage = err.message;
            } else if (typeof err === 'string') {
              errorMessage = err;
            } else if (err && typeof err === 'object' && 'message' in err) {
              errorMessage = String(err.message);
            }
            
            sheets.push({
              sheetName,
              status: 'error',
              error: errorMessage
            });
          }
        }

        const validCount = sheets.filter(s => s.status === 'valid').length;
        const errorCount = sheets.filter(s => s.status === 'error').length;
        const missingCount = sheets.filter(s => s.status === 'missing').length;

        const overallStatus = errorCount > 0 
          ? 'has_errors' 
          : missingCount > 0 
          ? 'has_missing' 
          : 'healthy';

        setStatus({
          overallStatus,
          totalSheets: sheets.length,
          validSheets: validCount,
          errorSheets: errorCount,
          missingSheets: missingCount,
          sheets,
          timestamp: new Date().toISOString()
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch sheet status');
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Sheet Status</h1>
            <Link href="/" className="text-sm text-white/80 hover:text-white transition-colors">
              ← Back to Home
            </Link>
          </div>
          <LoadingSpinner 
            message="Checking sheet status..." 
            variant="pulse"
            fullScreen={false}
          />
        </div>
      </div>
    );
  }

  if (error || !status) {
    return (
      <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Sheet Status</h1>
            <Link href="/" className="text-sm text-white/80 hover:text-white transition-colors">
              ← Back to Home
            </Link>
          </div>
          <div className="glass rounded-xl p-6 border border-white/20">
            <p className="text-white/80">{error || 'Failed to load sheet status'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Sheet Status</h1>
          <Link href="/" className="text-sm text-white/80 hover:text-white transition-colors">
            ← Back to Home
          </Link>
        </div>

        {/* Summary */}
        <div className="glass rounded-xl p-4 sm:p-6 mb-6 border border-white/20">
          <div className="flex flex-wrap items-center gap-4 text-sm text-white/90">
            <span>
              <strong>Total:</strong> {status.totalSheets} sheets
            </span>
            <span className="text-green-400">
              <strong>Valid:</strong> {status.validSheets}
            </span>
            {status.errorSheets > 0 && (
              <span className="text-red-400">
                <strong>Errors:</strong> {status.errorSheets}
              </span>
            )}
            {status.missingSheets > 0 && (
              <span className="text-yellow-400">
                <strong>Missing:</strong> {status.missingSheets}
              </span>
            )}
          </div>
        </div>

        {/* Sheets List */}
        <div className="space-y-4">
          {status.sheets.map((sheet, index) => {
            const sheetKey = `sheet-${index}`;
            const isOpen = openAccordion === sheetKey;
            
            return (
              <div key={index} className="glass rounded-xl border border-white/20 overflow-hidden">
                <div 
                  className="p-4 sm:p-6 hover:bg-white/5 transition-colors cursor-pointer"
                  onClick={() => setOpenAccordion(isOpen ? null : sheetKey)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg sm:text-xl font-semibold text-white">
                          {formatForDisplay(sheet.sheetName)}
                        </h3>
                        {sheet.status === 'valid' && (
                          <span className="text-green-400 text-sm">✓</span>
                        )}
                        {sheet.status === 'error' && (
                          <span className="text-red-400 text-sm">⚠</span>
                        )}
                        {sheet.status === 'missing' && (
                          <span className="text-yellow-400 text-sm">○</span>
                        )}
                      </div>
                      <div className="text-sm text-white/60">
                        {sheet.rowCount !== undefined ? (
                          <span>{sheet.rowCount} rows, {sheet.columnCount} columns</span>
                        ) : (
                          <span>No data</span>
                        )}
                      </div>
                    </div>
                    <button className="text-white/60 hover:text-white transition-colors">
                      {isOpen ? '▼' : '▶'}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-white/10 p-4 sm:p-6 bg-white/5 max-h-96 overflow-y-auto">
                    {sheet.status === 'error' && sheet.error && (
                      <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded">
                        <div className="text-red-400 text-sm font-semibold mb-2">Error Details:</div>
                        <div className="text-red-300 text-sm whitespace-pre-wrap break-words">
                          {sheet.error.split('\n')[0]}
                        </div>
                        {sheet.error.includes('not found') && (
                          <div className="mt-3 text-xs text-red-300/80">
                            💡 Tip: Check that the sheet name matches exactly (case-sensitive) in your Google Sheets.
                          </div>
                        )}
                        {sheet.error.includes('not publicly accessible') && (
                          <div className="mt-3 text-xs text-red-300/80">
                            💡 Tip: Share your Google Sheet with "Anyone with the link can view" permission.
                          </div>
                        )}
                        {sheet.error.includes('Bad Request') && (
                          <div className="mt-3 text-xs text-red-300/80">
                            💡 Tip: Verify the sheet name is correct and the sheet exists in your Google Sheets document.
                          </div>
                        )}
                      </div>
                    )}
                    
                    {sheet.columnNames && sheet.columnNames.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-white/90 mb-2">Columns ({sheet.columnNames.length}):</h4>
                        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                          {sheet.columnNames.map((col, idx) => (
                            <span 
                              key={idx} 
                              className="bg-white/10 text-white/80 px-2 py-1 rounded text-xs"
                            >
                              {formatForDisplay(col)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {sheet.status === 'missing' && (
                      <div className="text-yellow-400 text-sm">
                        This sheet is missing or empty in your Google Sheets.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Link to detailed analysis */}
        <div className="mt-6 text-center">
          <Link
            href="/sheet-analysis"
            className="text-sm text-white/80 hover:text-white underline transition-colors"
          >
            View Detailed Analysis →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SheetStatus;

