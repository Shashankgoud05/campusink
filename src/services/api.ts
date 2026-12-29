import type { PrinterModelSpec, ReleaseNoteEntry } from '../types';
import { PRINTER_SHOWROOM_SPECS, RELEASE_NOTES } from '../config/siteData';

/**
 * Modular service interfaces prepared for future backend integration
 * (Supabase, PostgreSQL, Netlify Functions, or Vercel Functions).
 * Environment variables are read via import.meta.env without hardcoded secrets.
 */

export const BACKEND_CONFIG = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
};

export interface ContactSubmission {
  name: string;
  email: string;
  organization?: string;
  topic: string;
  message: string;
}

export interface FeedbackSubmission {
  rating: number;
  category: string;
  comment: string;
}

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  message: string;
}

export interface ReleaseService {
  getLatestRelease(): Promise<ServiceResult<ReleaseNoteEntry>>;
  recordDownloadEvent(platform: string, version: string): Promise<void>;
}

export interface CompatibilityService {
  searchPrinters(query: string): Promise<PrinterModelSpec[]>;
}

export interface CommunicationService {
  submitContact(payload: ContactSubmission): Promise<ServiceResult<{ submittedAt: string }>>;
  submitFeedback(payload: FeedbackSubmission): Promise<ServiceResult<{ received: boolean }>>;
}

export interface UpdateCheckService {
  checkForUpdate(currentVersion: string): Promise<{ hasUpdate: boolean; latestVersion: string }>;
}

export interface AnalyticsService {
  trackPageView(route: string): void;
  trackEvent(name: string, props?: Record<string, string | number | boolean>): void;
}

export interface AdminAuthService {
  isAuthenticated(): boolean;
  signOut(): Promise<void>;
}

export const releaseService: ReleaseService = {
  async getLatestRelease() {
    return {
      ok: true,
      data: RELEASE_NOTES[0],
      message: 'Preview release metadata loaded locally.',
    };
  },
  async recordDownloadEvent() {
    // Wire to Netlify/Vercel Function or PostgreSQL RPC when installer is live.
  },
};

export const compatibilityService: CompatibilityService = {
  async searchPrinters(query: string) {
    const clean = query.trim().toLowerCase();
    if (!clean) return PRINTER_SHOWROOM_SPECS;
    return PRINTER_SHOWROOM_SPECS.filter(
      (p) =>
        p.name.toLowerCase().includes(clean) ||
        p.category.toLowerCase().includes(clean) ||
        p.connectivity.toLowerCase().includes(clean) ||
        p.description.toLowerCase().includes(clean)
    );
  },
};

export const communicationService: CommunicationService = {
  async submitContact(payload: ContactSubmission) {
    if (!payload.name.trim() || !payload.email.includes('@') || !payload.message.trim()) {
      return { ok: false, message: 'Please fill in your name, a valid email address, and a message.' };
    }
    if (BACKEND_CONFIG.apiBaseUrl) {
      try {
        const res = await fetch(`${BACKEND_CONFIG.apiBaseUrl}/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Request failed');
        return {
          ok: true,
          data: { submittedAt: new Date().toISOString() },
          message: 'Your message has been sent. We will respond shortly.',
        };
      } catch {
        return { ok: false, message: 'Unable to reach the contact endpoint right now. Please try again later.' };
      }
    }
    return {
      ok: true,
      data: { submittedAt: new Date().toISOString() },
      message: 'Message validated and captured locally in preview mode. Connect VITE_API_BASE_URL to enable email delivery.',
    };
  },
  async submitFeedback() {
    return {
      ok: true,
      data: { received: true },
      message: 'Thank you for your feedback.',
    };
  },
};

export const updateCheckService: UpdateCheckService = {
  async checkForUpdate(currentVersion: string) {
    return {
      hasUpdate: false,
      latestVersion: currentVersion,
    };
  },
};

export const analyticsService: AnalyticsService = {
  trackPageView() {
    // Ready for privacy-friendly analytics adapter.
  },
  trackEvent() {
    // Ready for privacy-friendly analytics adapter.
  },
};

export const adminAuthService: AdminAuthService = {
  isAuthenticated() {
    return false;
  },
  async signOut() {
    // Ready for future admin session integration.
  },
};
