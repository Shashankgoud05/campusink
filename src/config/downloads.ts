import type { DownloadConfig } from '../types';

/**
 * Single source of truth for CampusInk desktop application downloads.
 * Update `isAvailable` to `true` and supply the verified SHA-256 checksum
 * once the signed Windows installer is placed in `/public/downloads/CampusInk-Setup.exe`.
 */
export const DOWNLOAD_CONFIG: DownloadConfig = {
  appName: 'CampusInk Desktop',
  version: '0.1.0-preview',
  installerUrl: '/downloads/CampusInk-Setup.exe',
  fileSize: 'Pending build',
  releaseDate: 'Scheduled release',
  supportedOS: ['Windows 10 (64-bit)', 'Windows 11 (64-bit)'],
  sha256Checksum: 'Checksum will be published with the signed Windows installer',
  isAvailable: false,
  releaseNotesRoute: 'releases',
  platforms: [
    {
      id: 'windows',
      name: 'Windows',
      status: 'primary',
      label: 'Primary Platform',
      architecture: 'x64 · Windows 10 / 11',
      notes: 'Standalone desktop window with native Windows printer spooler integration.',
    },
    {
      id: 'macos',
      name: 'macOS',
      status: 'planned',
      label: 'Planned',
      architecture: 'Apple Silicon & Intel',
      notes: 'CUPS driver integration planned after Windows release stabilizes.',
    },
    {
      id: 'linux',
      name: 'Linux',
      status: 'planned',
      label: 'Planned',
      architecture: 'x64 AppImage / Deb',
      notes: 'Planned support for lab and library workstations running Ubuntu or Debian.',
    },
    {
      id: 'android',
      name: 'Android Companion',
      status: 'planned',
      label: 'Optional Future',
      architecture: 'No app required today',
      notes: 'Smartphone users print directly in the browser via QR scan without installing any APK.',
    },
  ],
};
