export function toTitleCase(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function formatFieldName(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export function formatForDisplay(text: string): string {
  if (!text) return '';
  let formatted = text.replace(/_/g, ' ');
  formatted = formatted
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
  return formatted
}

export function formatExperienceDate(dateString: string): string {
  if (!dateString) return ''
  
  const trimmed = dateString.trim()
  if (!trimmed) return ''
  
  const specialCases = ['present', 'current', 'now']
  const lowerTrimmed = trimmed.toLowerCase()
  if (specialCases.includes(lowerTrimmed)) {
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase()
  }
  
  const yyyyMmPattern = /^(\d{4})-(\d{2})$/
  const match = trimmed.match(yyyyMmPattern)
  
  if (match) {
    const year = match[1]
    const monthNum = parseInt(match[2], 10)
    
    if (monthNum >= 1 && monthNum <= 12) {
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ]
      return `${monthNames[monthNum - 1]} ${year}`
    }
  }
  
  try {
    const date = new Date(trimmed)
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long'
      })
    }
  } catch (e) {
    // Ignore parsing errors
  }
  
  return trimmed
}
