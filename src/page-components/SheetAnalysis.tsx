'use client'

import { useCallback, useEffect, useState } from 'react'
import { apiService } from '@/src/services/apiService';
import { formatForDisplay } from '@/src/services/routingService';
import { LoadingSpinner } from '@/src/components/ui/LoadingSpinner';

const SheetAnalysis = () => {
  const [analysis, setAnalysis] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [openAccordions, setOpenAccordions] = useState<Set<string>>(new Set());

  const loadAnalysis = useCallback(async () => {
    setLoading(true);
    try {
      const allSheetsData = await apiService.fetchAllSheetsForAnalysis();
      const result: Record<string, any> = {};
      const expectedSheetNames = ['about', 'skills', 'experience', 'projects', 'achievements', 'contacts', 'services', 'biodata', 'meta'];

      for (const [sheetName, data] of Object.entries(allSheetsData)) {
        const normalizedName = sheetName.toLowerCase().trim();

        if (data && Array.isArray(data) && data.length > 0) {
          const firstRow = data[0];
          const firstRowString = JSON.stringify(firstRow).toLowerCase();

          const hasErrorPattern = firstRowString.includes('error') || 
                                 firstRowString.includes('bad request') ||
                                 firstRowString.includes('not found') ||
                                 firstRowString.includes('access denied');

          if (hasErrorPattern && Object.keys(firstRow).length <= 2) {
            result[normalizedName] = {
              status: 'error',
              recordCount: 0,
              columns: [],
              columnCount: 0,
              sampleRow: null,
              error: 'Error response detected in sheet data'
            };
            continue;
          }

          const columns = Object.keys(data[0] || {});

          let hasErrors = false;
          let errorMessage = '';

          if (columns.length === 0) {
            hasErrors = true;
            errorMessage = 'Sheet has no columns';
          } else if (data.some((row: any) => !row || Object.keys(row).length === 0)) {
            hasErrors = true;
            errorMessage = 'Sheet contains empty or invalid rows';
          }

          result[normalizedName] = {
            status: hasErrors ? 'error' : 'valid',
            recordCount: data.length,
            columns: columns,
            columnCount: columns.length,
            sampleRow: data[0],
            error: hasErrors ? errorMessage : undefined
          };
        } else {
          result[normalizedName] = {
            status: 'missing',
            recordCount: 0,
            columns: [],
            columnCount: 0,
            sampleRow: null,
          };
        }
      }

      for (const expectedName of expectedSheetNames) {
        if (!result[expectedName]) {
          result[expectedName] = {
            status: 'missing',
            recordCount: 0,
            columns: [],
            columnCount: 0,
            sampleRow: null,
          };
        }
      }

      setAnalysis(result);
    } catch (error) {
      let errorMessage = 'Unknown error';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = String((error as any).message);
      }

      console.error('Error fetching all sheets for analysis:', error);
      setAnalysis({
        _error: {
          status: 'error',
          recordCount: 0,
          columns: [],
          columnCount: 0,
          sampleRow: null,
          error: errorMessage
        }
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

  const handleClearCache = useCallback(async () => {
    setIsClearing(true);
    setStatusMessage(null);
    try {
      await apiService.clearSheetCache();
      await loadAnalysis();
      setStatusMessage('Cache cleared. Latest sheet data loaded.');
    } catch (error) {
      let errorMessage = 'Failed to clear sheet cache.';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      setStatusMessage(errorMessage);
    } finally {
      setIsClearing(false);
    }
  }, [loadAnalysis]);

  if (loading) {
    return (
      <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <LoadingSpinner 
            message="Analyzing Google Sheets structure..." 
            variant="bars"
            fullScreen={false}
          />
        </div>
      </div>
    );
  }

  const toggleAccordion = (sheetName: string) => {
    setOpenAccordions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sheetName)) {
        newSet.delete(sheetName);
      } else {
        newSet.add(sheetName);
      }
      return newSet;
    });
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Google Sheets Structure Analysis</h1>
          <button
            onClick={handleClearCache}
            disabled={isClearing || loading}
            className="inline-flex items-center justify-center rounded-lg border border-white/30 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isClearing ? 'Clearing cache...' : 'Clear sheet cache'}
          </button>
        </div>
        {statusMessage && (
          <div className="mb-4 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm text-white/80">
            {statusMessage}
          </div>
        )}
        
        {Object.entries(analysis).map(([sheetName, data]) => {
          const isOpen = openAccordions.has(sheetName);
          
          return (
            <div key={sheetName} className="mb-4 glass rounded-xl border border-white/20 overflow-hidden">
              {/* Fixed Header Row */}
              <div 
                className="p-4 sm:p-6 hover:bg-white/5 transition-colors cursor-pointer"
                onClick={() => toggleAccordion(sheetName)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-lg sm:text-xl font-semibold text-white">{formatForDisplay(sheetName)}</h2>
                      {data.status === 'valid' && <span className="text-green-400 text-sm">✓ Valid</span>}
                      {data.status === 'error' && <span className="text-red-400 text-sm">⚠ Error</span>}
                      {data.status === 'missing' && <span className="text-yellow-400 text-sm">○ Missing</span>}
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm text-white/60">
                      <div>
                        <strong>Records:</strong> {data.recordCount || 0}
                      </div>
                      <div>
                        <strong>Columns:</strong> {data.columnCount || 0}
                      </div>
                    </div>
                  </div>
                  <button className="text-white/60 hover:text-white transition-colors ml-4">
                    {isOpen ? '▼' : '▶'}
                  </button>
                </div>
              </div>

              {/* Expandable Content */}
              {isOpen && (
                <div className="border-t border-white/10 p-4 sm:p-6 bg-white/5 max-h-96 overflow-y-auto">
                  {data.error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded">
                      <div className="text-red-400 text-sm font-semibold mb-2">Error Details:</div>
                      <div className="text-red-300 text-sm whitespace-pre-wrap break-words">
                        {data.error.split('\n')[0]}
                      </div>
                      {data.error.includes('not found') && (
                        <div className="mt-3 text-xs text-red-300/80">
                          💡 Tip: Check that the sheet name matches exactly (case-sensitive) in your Google Sheets.
                        </div>
                      )}
                      {data.error.includes('not publicly accessible') && (
                        <div className="mt-3 text-xs text-red-300/80">
                          💡 Tip: Share your Google Sheet with "Anyone with the link can view" permission.
                        </div>
                      )}
                      {data.error.includes('Bad Request') && (
                        <div className="mt-3 text-xs text-red-300/80">
                          💡 Tip: Verify the sheet name is correct and the sheet exists in your Google Sheets document.
                        </div>
                      )}
                    </div>
                  )}
                  
                  {data.columns && data.columns.length > 0 && (
                    <div className="mb-4">
                      <strong className="text-white/90 text-sm">Columns ({data.columns.length}):</strong>
                      <div className="flex flex-wrap gap-2 mt-2 max-h-48 overflow-y-auto">
                        {data.columns.map((col: string, idx: number) => (
                          <span key={idx} className="bg-white/10 text-white/80 px-2 py-1 rounded text-xs">
                            {formatForDisplay(col)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {data.sampleRow && (
            <div className="mt-4">
                      <strong className="text-white/90 text-sm">Sample Row:</strong>
                      <pre className="bg-white/5 border border-white/10 p-3 rounded mt-2 overflow-auto text-xs text-white/80 max-h-64">
                {JSON.stringify(
                  Object.fromEntries(
                    Object.entries(data.sampleRow).map(([key, value]) => [formatForDisplay(key), value])
                  ),
                  null,
                  2
                )}
              </pre>
            </div>
          )}
                </div>
              )}
            </div>
          );
        })}
        </div>
    </div>
  );
};

export default SheetAnalysis;
