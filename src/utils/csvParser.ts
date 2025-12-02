/**
 * CSV Parser Utility
 * DRY: Centralized CSV parsing logic
 * Clean Architecture: Utility layer - pure functions
 */

/**
 * Parse CSV rows handling quoted fields that may span multiple lines
 */
function parseCSVRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;
  let i = 0;
  
  while (i < csvText.length) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];
    
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        currentField += '"';
        i += 2;
        continue;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i++;
        continue;
      }
    } else if (char === ',' && !inQuotes) {
      // Field separator
      currentRow.push(currentField.trim());
      currentField = '';
      i++;
      continue;
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      // Row separator (only if not inside quotes)
      if (currentField.trim() || currentRow.length > 0) {
        currentRow.push(currentField.trim());
        if (currentRow.some(field => field.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      }
      // Skip \r\n pairs
      if (char === '\r' && nextChar === '\n') {
        i += 2;
      } else {
        i++;
      }
      continue;
    } else {
      currentField += char;
      i++;
    }
  }
  
  // Add last field and row if exists
  if (currentField.trim() || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some(field => field.length > 0)) {
      rows.push(currentRow);
    }
  }
  
  return rows;
}

/**
 * Convert CSV string to JSON array
 */
export function csvToJson(csv: string): any[] {
  if (!csv || csv.trim().length === 0) return [];
  
  const rows = parseCSVRows(csv);
  if (rows.length === 0) return [];
  
  // Parse header
  const headers = rows[0].map(h => h.replace(/^"|"$/g, '').trim());
  
  // Parse data rows
  const result: any[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const rowObj: any = {};
    headers.forEach((header, index) => {
      let value = (row[index] || '').replace(/^"|"$/g, '').trim();
      // Remove escaped quotes
      value = value.replace(/""/g, '"');
      rowObj[header] = value;
    });
    // Only add row if it has at least one non-empty value
    if (Object.values(rowObj).some(val => val && val.toString().trim())) {
      result.push(rowObj);
    }
  }
  
  return result;
}
