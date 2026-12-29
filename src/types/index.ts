export type AppRoute =
  | 'home'
  | 'download'
  | 'demo'
  | 'features'
  | 'compatibility'
  | 'install'
  | 'troubleshooting'
  | 'docs'
  | 'releases'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'not-found';

export type GraphicsMode = 'cinematic' | 'balanced' | 'performance';

export type StorySceneId =
  | 'hero'
  | 'connect'
  | 'generate'
  | 'scan'
  | 'upload'
  | 'customize'
  | 'print'
  | 'reset'
  | 'exploded';

export type PrinterArchetype =
  | 'laser'
  | 'inkjet'
  | 'inktank'
  | 'multifunction'
  | 'network'
  | 'usb'
  | 'wireless';

export interface PrintSettings {
  paperSize: 'A4' | 'Letter' | 'Legal' | 'A3';
  orientation: 'portrait' | 'landscape';
  colorMode: 'color' | 'bw';
  copies: number;
  margins: 'normal' | 'narrow' | 'none';
  pageRangeMode: 'all' | 'odd' | 'even' | 'custom';
  customRange: string;
  scaleMode: 'fit' | 'actual';
  showPrintableArea: boolean;
  duplex: boolean;
}

export interface SampleDocument {
  id: string;
  name: string;
  type: 'PDF' | 'JPG' | 'PNG';
  pages: number;
  sizeLabel: string;
  accent: string;
  subtitle: string;
}

export interface ExplodedComponentInfo {
  id: string;
  name: string;
  summary: string;
  spec: string;
  localAnchor: [number, number, number];
}

export interface PrinterModelSpec {
  id: PrinterArchetype;
  name: string;
  category: string;
  connectivity: string;
  description: string;
  typicalUse: string;
  colorSupport: boolean;
  duplexSupport: boolean;
}

export interface PlatformRelease {
  id: string;
  name: string;
  status: 'primary' | 'planned';
  label: string;
  architecture: string;
  notes: string;
}

export interface DownloadConfig {
  appName: string;
  version: string;
  installerUrl: string;
  fileSize: string;
  releaseDate: string;
  supportedOS: string[];
  sha256Checksum: string;
  isAvailable: boolean;
  releaseNotesRoute: AppRoute;
  platforms: PlatformRelease[];
}

export interface FeatureItem {
  number: string;
  id: string;
  title: string;
  summary: string;
  detail: string;
  motif: 'printer' | 'radar' | 'qr' | 'phone' | 'stack' | 'sliders' | 'preview' | 'pulse' | 'network' | 'timer' | 'queue' | 'driver';
}

export interface UseCaseItem {
  id: string;
  title: string;
  audience: string;
  description: string;
  setup: string;
  volumeNote: string;
}

export interface FaqItem {
  id: string;
  category: 'General' | 'Setup' | 'Printing' | 'Privacy';
  question: string;
  answer: string;
}

export interface ReleaseNoteEntry {
  version: string;
  date: string;
  stage: string;
  highlights: string[];
}

export interface DemoPrinterOption {
  id: string;
  name: string;
  connection: 'USB' | 'Wi-Fi' | 'Ethernet';
  paperSize: 'A4' | 'Letter';
  colorSupport: boolean;
  duplexSupport: boolean;
  type: PrinterArchetype;
}
