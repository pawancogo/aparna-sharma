import type { ComponentType } from 'react'

/**
 * Core domain models shared across applications.
 * These are UI-framework agnostic data contracts.
 */

export interface ContactFormData {
  name: string
  email: string
  phone: string
  message: string
  budget: string
  portal?: string
}

export interface SubscriptionStatus {
  isExpired: boolean
  daysRemaining: number | null
  isExpiringSoon: boolean
  expiryDate: string | null
}

export interface ContactConfig {
  adminEmail: string | undefined
  apiUrl: string | undefined
  hasContactMethod: boolean
}

export interface EmailInfo {
  email: string
  subject: string
}

export interface PersonalInfo {
  [key: string]: string
}

export interface Skill {
  [key: string]: string
}

export interface Experience {
  [key: string]: string
}

export interface Project {
  [key: string]: string
}

export interface Achievement {
  [key: string]: string
}

export interface Contact {
  [key: string]: string
}

export interface Service {
  [key: string]: string
}

export interface MetaSheet {
  sheet_name: string
  display_name?: string
  active?: string
  [key: string]: string | undefined
}

export interface PortfolioData {
  Skills?: Skill[]
  Experience?: Experience[]
  Projects?: Project[]
  Achievements?: Achievement[]
  Contacts?: Contact[]
  Services?: Service[]
  Meta?: MetaSheet[]
  About?: PersonalInfo[]
  Profile?: any[]
  ActiveProfile?: any
  sheetId?: string
  [key: string]: any
}

export interface RouteConfig {
  path: string
  sheetName: string
  Component: ComponentType<any>
}

export interface NavItem {
  path: string
  label: string
  sheetName?: string
}

export interface ActiveSheet {
  sheetName: string
  displayName?: string
  order: number
  active: boolean
}


