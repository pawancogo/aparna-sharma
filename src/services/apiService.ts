/**
 * API Service - Thin wrapper around Next.js API routes
 * Keeps Google Sheet credentials on the server and returns hydrated data to the client
 */

import { PortfolioData } from '../types'

class ApiService {
  private readonly baseUrl = '/api/sheets'

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const { method = 'GET', ...rest } = init || {}

    const response = await fetch(`${this.baseUrl}${path}`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      method,
      ...rest,
    })

    let payload: any = null
    try {
      payload = await response.json()
    } catch (error) {
      // Ignore JSON parsing errors for empty responses
    }

    if (!response.ok) {
      // Preserve status code for 401 handling
      const error: any = new Error(
        (payload && (payload.error || payload.message)) ||
        `Request to ${path} failed with status ${response.status}`
      )
      error.status = response.status
      error.payload = payload
      throw error
    }

    return payload as T
  }

  /**
   * Fetch header data only (Meta, About, Contacts) - optimized for navbar
   */
  async fetchHeaderData(): Promise<Partial<PortfolioData>> {
    return this.request<Partial<PortfolioData>>('/header')
  }

  /**
   * Fetch master sheet data (entire workbook)
   */
  async fetchMasterData(): Promise<PortfolioData> {
    return this.request<PortfolioData>('/master')
  }

  /**
   * Fetch a specific sheet by name
   */
  async fetchSheet(sheetName: string): Promise<any[]> {
    const safeName = encodeURIComponent(sheetName.trim())
    return this.request<any[]>(`/${safeName}`)
  }

  /**
   * Fetch all sheets for analysis (raw workbook map)
   */
  async fetchAllSheetsForAnalysis(): Promise<Record<string, any[]>> {
    return this.request<Record<string, any[]>>('/analysis')
  }

  /**
   * Fetch multiple sheets at once (helper used by tooling)
   */
  async fetchBulkSheets(sheetNames: string[]): Promise<Record<string, any[]>> {
    const allSheets = await this.fetchAllSheetsForAnalysis()
    const result: Record<string, any[]> = {}

    for (const sheetName of sheetNames) {
      const normalizedName = sheetName.toLowerCase().trim()
      if (allSheets[normalizedName]) {
        result[normalizedName] = allSheets[normalizedName]
      }
    }

    return result
  }

  /**
   * Clear cached sheets on the server (forces fresh Google Sheets fetch)
   */
  async clearSheetCache(sheetId?: string): Promise<void> {
    await this.request<{ success: boolean }>('/cache', {
      method: 'POST',
      body: JSON.stringify(
        sheetId ? { sheetId } : {},
      ),
    })
  }
}

export const apiService = new ApiService()

