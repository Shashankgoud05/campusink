import { useState } from 'react';
import { Download, RefreshCw, Settings, Check, Clock, ShieldCheck } from 'lucide-react';
import { DOWNLOAD_CONFIG } from '../config/downloads';
import { QrCanvas } from '../components/QrCanvas';
import type { AppRoute } from '../types';
import { soundEngine } from '../utils/audio';

interface DownloadSectionProps {
  onNavigate?: (route: AppRoute) => void;
}

export function DownloadSection({ onNavigate }: DownloadSectionProps) {
  const [qrSeed, setQrSeed] = useState('STN-2091');
  const [settingsHint, setSettingsHint] = useState(false);

  const handleRefresh = () => {
    soundEngine.playClick();
    setQrSeed(`STN-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <section
      id="download"
      className="relative z-10 bg-[#F7F9FF] border-t border-[#070E2E]/10 py-24 px-6"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="text-xs font-semibold text-[#0B27E5] mb-2">
              {DOWNLOAD_CONFIG.appName} · {DOWNLOAD_CONFIG.version}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#070E2E] leading-tight">
              Your printing station starts here.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
              The Windows desktop application runs in its own independent standalone window
              with no browser requirement. Smartphone users never install an APK.
            </p>

            <div className="mt-8">
              {DOWNLOAD_CONFIG.isAvailable ? (
                <a
                  href={DOWNLOAD_CONFIG.installerUrl}
                  download
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors whitespace-nowrap"
                >
                  <Download size={17} />
                  <span>Download CampusInk for Windows</span>
                </a>
              ) : (
                <div className="flex flex-col items-start gap-2.5">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#445175] bg-white border border-[#070E2E]/15 rounded-md cursor-not-allowed whitespace-nowrap"
                  >
                    <Clock size={16} className="text-[#0B27E5]" />
                    <span>Download coming soon</span>
                  </button>
                  <p className="text-xs text-[#5A7065] max-w-sm leading-relaxed">
                    The standalone Windows installer is developed separately and will publish at{' '}
                    <span className="font-mono text-[#070E2E]">{DOWNLOAD_CONFIG.installerUrl}</span>{' '}
                    once signed.
                  </p>
                </div>
              )}
            </div>

            <dl className="mt-8 pt-6 border-t border-[#070E2E]/10 grid grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="text-[#5A7065]">Supported OS</dt>
                <dd className="text-[#070E2E] font-medium mt-0.5">Windows 10 / 11 (64-bit)</dd>
              </div>
              <div>
                <dt className="text-[#5A7065]">Installer Size</dt>
                <dd className="text-[#070E2E] font-medium mt-0.5 tabular-nums">{DOWNLOAD_CONFIG.fileSize}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#5A7065] inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-[#0B27E5]" />
                  <span>SHA-256 Checksum</span>
                </dt>
                <dd className="font-mono text-[11px] text-[#445175] mt-1 break-all">
                  {DOWNLOAD_CONFIG.sha256Checksum}
                </dd>
              </div>
            </dl>

            {onNavigate && (
              <div className="mt-6 flex flex-wrap gap-5 text-xs">
                <button
                  type="button"
                  onClick={() => onNavigate('releases')}
                  className="text-[#0B27E5] font-medium hover:underline"
                >
                  View release notes
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('install')}
                  className="text-[#445175] hover:text-[#070E2E]"
                >
                  Installation guide
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-[#070E2E]/14 rounded-xl overflow-hidden shadow-lg">
              <div className="flex items-center justify-between px-5 py-3 bg-[#EDF2FF] border-b border-[#070E2E]/10">
                <span className="text-xs font-semibold text-[#070E2E]">
                  CampusInk Desktop Window (Preview)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#070E2E] bg-white border border-[#070E2E]/12 rounded hover:border-[#0B27E5]"
                    aria-label="Refresh preview session"
                  >
                    <RefreshCw size={11} />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettingsHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#070E2E] bg-white border border-[#070E2E]/12 rounded hover:border-[#0B27E5]"
                    aria-label="Toggle settings note"
                  >
                    <Settings size={11} />
                    <span>Settings</span>
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-7 flex flex-col gap-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#070E2E]/10">
                    <div>
                      <div className="text-xs text-[#5A7065]">Connected Printer</div>
                      <div className="font-display text-base font-semibold text-[#070E2E] mt-0.5">
                        Hallway Laser Printer (Demo)
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B27E5]">
                      <Check size={13} />
                      Ready
                    </span>
                  </div>

                  <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs tabular-nums">
                    <div>
                      <dt className="text-[#5A7065]">Connection</dt>
                      <dd className="text-[#070E2E] mt-0.5">USB · Local host</dd>
                    </div>
                    <div>
                      <dt className="text-[#5A7065]">Diagnostics</dt>
                      <dd className="text-[#070E2E] mt-0.5">Spooler healthy</dd>
                    </div>
                    <div>
                      <dt className="text-[#5A7065]">Connected Devices</dt>
                      <dd className="text-[#070E2E] mt-0.5">0 active phones</dd>
                    </div>
                    <div>
                      <dt className="text-[#5A7065]">Print Queue</dt>
                      <dd className="text-[#070E2E] mt-0.5">0 pending jobs</dd>
                    </div>
                    <div>
                      <dt className="text-[#5A7065]">Network Mode</dt>
                      <dd className="text-[#070E2E] mt-0.5">Local Station</dd>
                    </div>
                    <div>
                      <dt className="text-[#5A7065]">Session Timer</dt>
                      <dd className="text-[#0B27E5] font-mono font-semibold mt-0.5">05:00</dd>
                    </div>
                  </dl>

                  {settingsHint && (
                    <div className="text-xs text-[#445175] bg-[#F7F9FF] border border-[#070E2E]/10 rounded-md p-3">
                      Desktop settings will control session timeout length, default printer selection, and automatic startup preference.
                    </div>
                  )}
                </div>

                <div className="sm:col-span-5 flex flex-col items-center justify-center bg-[#F7F9FF] border border-[#070E2E]/10 rounded-lg p-5">
                  <div className="p-2 bg-white border border-[#070E2E]/10 rounded-md">
                    <QrCanvas value={`https://campusink.app/station/${qrSeed}`} size={132} />
                  </div>
                  <div className="mt-3 font-mono text-xs text-[#445175] tabular-nums">
                    {qrSeed}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {DOWNLOAD_CONFIG.platforms.map((p) => (
                <div key={p.id} className="pt-3 border-t border-[#070E2E]/15">
                  <div className="text-sm font-display font-medium text-[#070E2E]">
                    {p.name}
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      p.status === 'primary' ? 'text-[#0B27E5] font-semibold' : 'text-[#5A7065]'
                    }`}
                  >
                    {p.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
