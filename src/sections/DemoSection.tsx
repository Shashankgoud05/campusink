import { useState, useEffect } from 'react';
import { RefreshCw, QrCode, FileText, Printer, RotateCcw, Check, Smartphone, Monitor } from 'lucide-react';
import { QrCanvas } from '../components/QrCanvas';
import { DEMO_PRINTERS, SAMPLE_DOCUMENTS } from '../config/siteData';
import type { PrintSettings } from '../types';
import { soundEngine } from '../utils/audio';

interface DemoSectionProps {
  onTrigger3DPrint?: () => void;
}

type SimStep = 'pair' | 'upload' | 'settings' | 'printing' | 'done';

export function DemoSection({ onTrigger3DPrint }: DemoSectionProps) {
  const [selectedPrinterId, setSelectedPrinterId] = useState(DEMO_PRINTERS[0].id);
  const [sessionCode, setSessionCode] = useState('CI-842K');
  const [secondsLeft, setSecondsLeft] = useState(299);
  const [step, setStep] = useState<SimStep>('pair');
  const [selectedDocId, setSelectedDocId] = useState(SAMPLE_DOCUMENTS[0].id);
  const [progress, setProgress] = useState(0);
  const [settings, setSettings] = useState<PrintSettings>({
    paperSize: 'A4',
    orientation: 'portrait',
    colorMode: 'bw',
    copies: 1,
    margins: 'normal',
    pageRangeMode: 'all',
    customRange: '1-2',
    scaleMode: 'fit',
    showPrintableArea: false,
    duplex: true,
  });

  const printer = DEMO_PRINTERS.find((p) => p.id === selectedPrinterId) ?? DEMO_PRINTERS[0];
  const doc = SAMPLE_DOCUMENTS.find((d) => d.id === selectedDocId) ?? SAMPLE_DOCUMENTS[0];

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 300));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (step !== 'printing') return;
    setProgress(0);
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          window.clearInterval(id);
          soundEngine.playCompleteChord();
          setStep('done');
          return 100;
        }
        return p + 10;
      });
    }, 240);
    return () => window.clearInterval(id);
  }, [step]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const regenerateQr = () => {
    soundEngine.playClick();
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let token = 'CI-';
    for (let i = 0; i < 4; i++) {
      token += chars[Math.floor(Math.random() * chars.length)];
    }
    setSessionCode(token);
    setSecondsLeft(300);
    setStep('pair');
  };

  const handleSelectPrinter = (id: string) => {
    soundEngine.playClick();
    setSelectedPrinterId(id);
    const next = DEMO_PRINTERS.find((p) => p.id === id);
    if (next) {
      setSettings((s) => ({
        ...s,
        paperSize: next.paperSize,
        colorMode: next.colorSupport ? s.colorMode : 'bw',
        duplex: next.duplexSupport ? s.duplex : false,
      }));
    }
  };

  const handleStartPrint = () => {
    soundEngine.playPrintFeed();
    setStep('printing');
    onTrigger3DPrint?.();
  };

  const handleReset = () => {
    soundEngine.playClick();
    regenerateQr();
    setProgress(0);
  };

  return (
    <section
      id="demo"
      className="relative z-10 bg-white border-t border-[#070E2E]/10 py-24 px-6"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold text-[#0B27E5] mb-2">
              Interactive Demo · Simulated in browser
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#070E2E] leading-tight">
              Try the entire workflow. Right here.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
              This browser simulator walks through the real CampusInk desktop-to-phone
              experience using sample documents. No real printer is connected and no files leave your device.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#070E2E] bg-[#EDF2FF] hover:bg-[#dce8e0] border border-[#070E2E]/12 rounded-md transition-colors whitespace-nowrap"
          >
            <RotateCcw size={14} />
            <span>Reset Session</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-xs text-[#5A7065] mr-2">Select demo printer:</span>
          {DEMO_PRINTERS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPrinter(p.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                selectedPrinterId === p.id
                  ? 'bg-[#0B27E5] border-[#0B27E5] text-white'
                  : 'bg-[#F7F9FF] border-[#070E2E]/12 text-[#445175] hover:text-[#070E2E]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-[#F7F9FF] border border-[#070E2E]/12 rounded-xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-[#070E2E]/10">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#070E2E]">
                <Monitor size={14} className="text-[#0B27E5]" />
                <span>CampusInk Desktop (Host Station Preview)</span>
              </div>
              <span className="text-xs font-medium text-[#0B27E5] tabular-nums">
                {step === 'pair' ? 'Standby' : step === 'printing' ? 'Printing' : step === 'done' ? 'Delivered' : 'Phone paired'}
              </span>
            </div>

            <div className="p-6 sm:p-8 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
              <div className="flex flex-col gap-5">
                <div>
                  <div className="text-xs text-[#5A7065]">Active printer</div>
                  <div className="font-display text-lg font-semibold text-[#070E2E] mt-1">
                    {printer.name}
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-xs tabular-nums pt-3 border-t border-[#070E2E]/10">
                  <div>
                    <dt className="text-[#5A7065]">Connection</dt>
                    <dd className="text-[#070E2E] font-medium mt-0.5">{printer.connection}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5A7065]">Paper Size</dt>
                    <dd className="text-[#070E2E] font-medium mt-0.5">{printer.paperSize}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5A7065]">Color</dt>
                    <dd className="text-[#070E2E] font-medium mt-0.5">
                      {printer.colorSupport ? 'Supported' : 'Monochrome'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5A7065]">Duplex</dt>
                    <dd className="text-[#070E2E] font-medium mt-0.5">
                      {printer.duplexSupport ? 'Supported' : 'Single-sided'}
                    </dd>
                  </div>
                </dl>

                <div className="pt-3 border-t border-[#070E2E]/10">
                  <div className="text-xs text-[#5A7065] mb-1.5">Queue status</div>
                  {step === 'printing' ? (
                    <div className="space-y-1.5">
                      <div className="text-xs text-[#0B27E5] font-semibold tabular-nums">
                        Sending {doc.name} · {progress}%
                      </div>
                      <div className="w-full h-1.5 bg-[#DCE6E0] rounded overflow-hidden">
                        <div
                          className="h-full bg-[#0B27E5] transition-all duration-200"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  ) : step === 'done' ? (
                    <div className="inline-flex items-center gap-1.5 text-xs text-[#0B27E5] font-semibold">
                      <Check size={14} />
                      <span>Completed · Temporary files cleared</span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#445175]">
                      0 pending jobs · {step === 'pair' ? '0 devices connected' : '1 phone connected (demo)'}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center bg-white border border-[#070E2E]/10 rounded-lg p-6">
                <div className="p-2 bg-white border border-[#070E2E]/10 rounded-lg">
                  <QrCanvas value={`https://campusink.app/sim/${sessionCode}`} size={148} />
                </div>
                <div className="mt-4 flex items-center gap-3 text-xs tabular-nums">
                  <span className="font-mono text-[#070E2E]">{sessionCode}</span>
                  <span aria-hidden="true" className="text-[#070E2E]/20">·</span>
                  <span className="font-mono text-[#0B27E5] font-medium">{formatTime(secondsLeft)}</span>
                </div>
                <button
                  type="button"
                  onClick={regenerateQr}
                  className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#070E2E] bg-[#EDF2FF] hover:bg-[#dce8e0] border border-[#070E2E]/10 rounded-md transition-colors whitespace-nowrap"
                >
                  <RefreshCw size={13} />
                  <span>New QR Code</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F7F9FF] border border-[#070E2E]/12 rounded-xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-[#070E2E]/10">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#070E2E]">
                <Smartphone size={14} className="text-[#0B27E5]" />
                <span>Smartphone Browser</span>
              </div>
              <span className="text-xs text-[#5A7065]">No app installed</span>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              {step === 'pair' && (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-6 gap-4">
                  <div className="w-16 h-16 rounded-xl bg-white border border-[#0B27E5]/35 flex items-center justify-center text-[#0B27E5]">
                    <QrCode size={32} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#070E2E]">
                      Ready to scan
                    </h3>
                    <p className="text-sm text-[#445175] mt-1 max-w-xs">
                      Simulate scanning code <span className="font-mono text-[#0B27E5] font-medium">{sessionCode}</span> to open the print interface.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playScanChime();
                      setStep('upload');
                    }}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors whitespace-nowrap"
                  >
                    Simulate QR Scan
                  </button>
                </div>
              )}

              {step === 'upload' && (
                <div className="flex flex-col gap-3">
                  <div className="text-xs font-semibold text-[#0B27E5]">
                    Step 2 · Choose a sample document
                  </div>
                  {SAMPLE_DOCUMENTS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedDocId(d.id);
                      }}
                      className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                        selectedDocId === d.id
                          ? 'bg-[#EDF2FF] border-[#0B27E5]'
                          : 'bg-white border-[#070E2E]/10 hover:border-[#0B27E5]/45'
                      }`}
                    >
                      <FileText size={16} className="text-[#0B27E5] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#070E2E] truncate">
                          {d.name}
                        </div>
                        <div className="text-xs text-[#5A7065] tabular-nums">
                          {d.type} · {d.pages} pages · {d.sizeLabel}
                        </div>
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setStep('settings');
                    }}
                    className="mt-2 w-full py-2.5 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors"
                  >
                    Continue to Settings
                  </button>
                </div>
              )}

              {step === 'settings' && (
                <div className="flex flex-col gap-4">
                  <div className="text-xs font-semibold text-[#0B27E5]">
                    Step 3 · Review &amp; print
                  </div>

                  <div className="bg-white border border-[#070E2E]/10 rounded-lg p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#070E2E] truncate">
                        {doc.name}
                      </div>
                      <div className="text-xs text-[#5A7065] tabular-nums">
                        {settings.paperSize} · {settings.orientation} · {settings.copies} {settings.copies === 1 ? 'copy' : 'copies'}
                      </div>
                    </div>
                    <div
                      className={`w-9 h-12 rounded-sm shrink-0 bg-[#F7F9FF] border border-[#070E2E]/12 p-1 ${
                        settings.colorMode === 'bw' ? 'grayscale' : ''
                      }`}
                    >
                      <div
                        className="h-2 w-full rounded-[1px]"
                        style={{ backgroundColor: doc.accent }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label className="flex flex-col gap-1">
                      <span className="text-[#445175]">Color Mode</span>
                      <select
                        value={settings.colorMode}
                        disabled={!printer.colorSupport}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            colorMode: e.target.value as 'color' | 'bw',
                          }))
                        }
                        className="bg-white border border-[#070E2E]/15 rounded px-2.5 py-2 text-[#070E2E] disabled:opacity-50"
                      >
                        <option value="bw">Black &amp; White</option>
                        {printer.colorSupport && <option value="color">Color</option>}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[#445175]">Copies</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={settings.copies}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            copies: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                          }))
                        }
                        className="bg-white border border-[#070E2E]/15 rounded px-2.5 py-2 text-[#070E2E] tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[#445175]">Orientation</span>
                      <select
                        value={settings.orientation}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            orientation: e.target.value as 'portrait' | 'landscape',
                          }))
                        }
                        className="bg-white border border-[#070E2E]/15 rounded px-2.5 py-2 text-[#070E2E]"
                      >
                        <option value="portrait">Portrait</option>
                        <option value="landscape">Landscape</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[#445175]">Duplex</span>
                      <select
                        value={settings.duplex ? 'yes' : 'no'}
                        disabled={!printer.duplexSupport}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, duplex: e.target.value === 'yes' }))
                        }
                        className="bg-white border border-[#070E2E]/15 rounded px-2.5 py-2 text-[#070E2E] disabled:opacity-50"
                      >
                        <option value="no">Single-sided</option>
                        {printer.duplexSupport && <option value="yes">Double-sided</option>}
                      </select>
                    </label>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep('upload')}
                      className="px-4 py-2.5 text-xs font-medium text-[#445175] hover:text-[#070E2E] bg-white border border-[#070E2E]/15 rounded-md"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleStartPrint}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors"
                    >
                      <Printer size={15} />
                      <span>Start Demo Print</span>
                    </button>
                  </div>
                </div>
              )}

              {step === 'printing' && (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-4">
                  <Printer size={32} className="text-[#0B27E5]" />
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#070E2E]">
                      Sending to printer…
                    </h3>
                    <p className="text-sm text-[#445175] mt-1 tabular-nums">
                      {doc.name} · {progress}% complete
                    </p>
                  </div>
                  <div className="w-full max-w-xs h-2 bg-[#DCE6E0] rounded overflow-hidden">
                    <div
                      className="h-full bg-[#0B27E5] transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {step === 'done' && (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#0B27E5]/12 border border-[#0B27E5]/35 flex items-center justify-center text-[#0B27E5]">
                    <Check size={28} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#070E2E]">
                      Demonstration complete
                    </h3>
                    <p className="text-sm text-[#445175] mt-1 max-w-xs">
                      In the real desktop station, temporary files clear automatically after delivery.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors whitespace-nowrap"
                  >
                    Start New Session
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
