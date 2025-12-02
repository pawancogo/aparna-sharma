/**
 * Filters array data to only include rows where active is TRUE or '1'
 * If no active column exists, returns all data (backward compatibility)
 * 
 * @param data - Array of objects (rows from sheet)
 * @returns Filtered array containing only active rows
 */
export function filterActiveRows<T extends Record<string, any>>(data: T[]): T[] {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return data || [];
  }

  // Check if any row has an 'active' column (case-insensitive)
  const hasActiveColumn = data.some(row => {
    return 'active' in row || 
           'Active' in row || 
           'ACTIVE' in row ||
           'active_' in row ||
           'Active_' in row;
  });

  // If no active column exists, return all data (backward compatibility)
  if (!hasActiveColumn) {
    return data;
  }

  // Filter rows where active is TRUE or '1'
  return data.filter(row => {
    const active = row.active || 
                   row.Active || 
                   row.ACTIVE ||
                   row.active_ ||
                   row.Active_ ||
                   '';
    
    const activeValue = active.toString().trim().toUpperCase();
    return activeValue === 'TRUE' || activeValue === '1';
  });
}
