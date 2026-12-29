import { useEffect, useRef, useState } from 'react';
import { RefreshCw, FileText, Image as ImageIcon, Check, Printer, RotateCcw } from 'lucide-react';
import { QrCanvas } from '../components/QrCanvas';
import { SAMPLE_DOCUMENTS } from '../config/siteData';
import type { PrintSettings, StorySceneId } from '../types';
import { soundEngine } from '../utils/audio';

interface StorySectionProps {
  qrValue: string;
  qrCountdown: string;
  onRefreshQr: () => void;
  onTriggerPrint: () => void;
  onActiveSceneChange: (scene: StorySceneId) => void;
}

const DEFAULT_SETTINGS: PrintSettings = {
  paperSize: 'A4',
  orientation: 'portrait',
  colorMode: 'color',
  copies: 1,
  margins: 'normal',
  pageRangeMode: 'all',
  customRange: '1-3',
  scaleMode: 'fit',
  showPrintableArea: false,
  duplex: false,
};

export function StorySection({
  qrValue,
  qrCountdown,
  onRefreshQr,
  onTriggerPrint,
  onActiveSceneChange,
}: StorySectionProps) {
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([SAMPLE_DOCUMENTS[0].id]);
  const [settings, setSettings] = useState<PrintSettings>(DEFAULT_SETTINGS);
  const [scanDone, setScanDone] = useState(false);
  const [printStatus, setPrintStatus] = useState<'idle' | 'printing' | 'done'>('idle');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-scene') as StorySceneId | null;
            if (id) onActiveSceneChange(id);
          }
        }
      },
      { threshold: 0.45 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [onActiveSceneChange]);

  const toggleDoc = (id: string) => {
    soundEngine.playClick();
    setSelectedDocIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const handlePrint = () => {
    soundEngine.playPrintFeed();
    setPrintStatus('printing');
    onTriggerPrint();
    window.setTimeout(() => {
      soundEngine.playCompleteChord();
      setPrintStatus('done');
    }, 2600);
  };

  const handleReset = () => {
    soundEngine.playClick();
    setScanDone(false);
    setPrintStatus('idle');
    setSelectedDocIds([SAMPLE_DOCUMENTS[0].id]);
    setSettings(DEFAULT_SETTINGS);
    onRefreshQr();
  };

  const setRef = (id: string) => (el: HTMLElement | null) => {
    sectionRefs.current[id] = el;
  };

  const previewDoc =
    SAMPLE_DOCUMENTS.find((d) => d.id === selectedDocIds[0]) ?? SAMPLE_DOCUMENTS[0];
  const isLandscape = settings.orientation === 'landscape';
  const marginPad =
    settings.margins === 'none' ? 'p-1' : settings.margins === 'narrow' ? 'p-3' : 'p-6';

  return (
    <div id="experience" className="relative z-10 max-w-[1380px] mx-auto px-6">
      {/* Scene 1 — Connect */}
      <article
        ref={setRef('connect')}
        data-scene="connect"
        className="min-h-[82vh] flex items-center py-20"
      >
        <div className="max-w-lg bg-white/94 border border-[#070E2E]/12 rounded-xl p-8 shadow-sm">
          <div className="text-xs font-semibold text-[#0B27E5] mb-3">01 · Connect</div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
            One connection changes everything.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
            Plug your USB or network printer into a Windows computer running CampusInk.
            The desktop station reads your installed driver capabilities and prepares the queue.
          </p>

          <div className="mt-6 pt-5 border-t border-[#070E2E]/10">
            <div className="text-xs text-[#5A7065] mb-3">
              Simulated station diagnostics (demonstration)
            </div>
            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm tabular-nums">
              <div>
                <dt className="text-xs text-[#5A7065]">Printer Status</dt>
                <dd className="font-semibold text-[#0B27E5]">Connected</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A7065]">Connection</dt>
                <dd className="font-medium text-[#070E2E]">USB / Wi-Fi</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A7065]">Paper Size</dt>
                <dd className="font-medium text-[#070E2E]">A4</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A7065]">Color Support</dt>
                <dd className="font-medium text-[#070E2E]">Available</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#5A7065]">Queue Status</dt>
                <dd className="font-medium text-[#07199C]">Ready for incoming session</dd>
              </div>
            </dl>
          </div>
        </div>
      </article>

      {/* Scene 2 — Generate */}
      <article
        ref={setRef('generate')}
        data-scene="generate"
        className="min-h-[82vh] flex items-center justify-end py-20"
      >
        <div className="max-w-lg w-full bg-white/94 border border-[#070E2E]/12 rounded-xl p-8 shadow-sm">
          <div className="text-xs font-semibold text-[#0B27E5] mb-3">02 · Generate</div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
            A fresh connection. Every time.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
            Each printing session receives a unique, temporary QR code with an active
            countdown timer. Refreshing immediately expires the previous code.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center gap-6 bg-[#F7F9FF] p-5 rounded-lg border border-[#070E2E]/10">
            <div className="relative p-2 bg-white border border-[#070E2E]/10 rounded-lg shrink-0">
              <QrCanvas value={qrValue} size={136} />
            </div>
            <div className="flex flex-col gap-2.5">
              <div className="text-xs text-[#5A7065]">Session timer</div>
              <div className="font-mono text-2xl font-medium text-[#0B27E5] tabular-nums">
                {qrCountdown}
              </div>
              <div className="font-mono text-xs text-[#5A7065] truncate max-w-[200px]">
                {qrValue.split('/').pop()}
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onRefreshQr();
                }}
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors whitespace-nowrap"
              >
                <RefreshCw size={13} />
                <span>Refresh QR Code</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Scene 3 — Scan */}
      <article
        ref={setRef('scan')}
        data-scene="scan"
        className="min-h-[80vh] flex items-center py-20"
      >
        <div className="max-w-lg bg-white/94 border border-[#070E2E]/12 rounded-xl p-8 shadow-sm">
          <div className="text-xs font-semibold text-[#0B27E5] mb-3">03 · Scan</div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
            Your phone is the remote.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
            Point any smartphone camera at the screen. No app store download, no driver
            installation, and no guest Wi-Fi printing headaches. The mobile browser opens directly.
          </p>

          <div className="mt-6 flex items-center justify-between gap-4 bg-[#F7F9FF] p-4 rounded-lg border border-[#070E2E]/10">
            <div className="text-sm">
              <div className="font-medium text-[#070E2E]">
                {scanDone ? 'Session Paired (Demo)' : 'Waiting for scan'}
              </div>
              <div className="text-xs text-[#5A7065] mt-0.5">
                {scanDone ? 'Mobile browser printing interface active' : 'Tap to preview scanning feedback'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playScanChime();
                setScanDone((v) => !v);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                scanDone
                  ? 'bg-[#07199C] text-white'
                  : 'bg-[#0B27E5] hover:bg-[#0A7147] text-white'
              }`}
            >
              {scanDone && <Check size={14} />}
              <span>{scanDone ? 'Connected' : 'Simulate Scan'}</span>
            </button>
          </div>
        </div>
      </article>

      {/* Scene 4 — Upload */}
      <article
        ref={setRef('upload')}
        data-scene="upload"
        className="min-h-[82vh] flex items-center justify-end py-20"
      >
        <div className="max-w-lg w-full bg-white/94 border border-[#070E2E]/12 rounded-xl p-8 shadow-sm">
          <div className="text-xs font-semibold text-[#0B27E5] mb-3">04 · Upload</div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
            Bring your documents.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
            Queue a single file or select multiple PDF, JPG, and PNG documents together.
            Toggle sample items below to preview multi-file selection.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            {SAMPLE_DOCUMENTS.map((doc) => {
              const selected = selectedDocIds.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => toggleDoc(doc.id)}
                  className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                    selected
                      ? 'bg-[#EDF2FF] border-[#0B27E5]'
                      : 'bg-[#F7F9FF] border-[#070E2E]/10 hover:border-[#0B27E5]/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {doc.type === 'PDF' ? (
                      <FileText size={18} className="text-[#0B27E5] shrink-0" />
                    ) : (
                      <ImageIcon size={18} className="text-[#07199C] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#070E2E] truncate">
                        {doc.name}
                      </div>
                      <div className="text-xs text-[#5A7065] tabular-nums">
                        {doc.type} · {doc.pages} {doc.pages === 1 ? 'page' : 'pages'} · {doc.sizeLabel}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border ${
                      selected
                        ? 'bg-[#0B27E5] border-[#0B27E5] text-white'
                        : 'border-[#070E2E]/25 bg-white'
                    }`}
                  >
                    {selected && <Check size={12} />}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-3 text-xs text-[#5A7065] tabular-nums">
            {selectedDocIds.length} sample {selectedDocIds.length === 1 ? 'document' : 'documents'} selected (local demo)
          </div>
        </div>
      </article>

      {/* Scene 5 — Customize */}
      <article
        ref={setRef('customize')}
        data-scene="customize"
        className="min-h-[92vh] flex items-center py-20"
      >
        <div className="w-full bg-white/95 border border-[#070E2E]/12 rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch shadow-sm">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <div className="text-xs font-semibold text-[#0B27E5] mb-2">05 · Customize</div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
                Every detail. Under your control.
              </h2>
              <p className="mt-2 text-sm text-[#445175]">
                Adjust print settings and watch the live sheet preview update immediately.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#445175]">Paper Size</span>
                <select
                  value={settings.paperSize}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      paperSize: e.target.value as PrintSettings['paperSize'],
                    }))
                  }
                  className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E]"
                >
                  <option value="A4">A4</option>
                  <option value="Letter">Letter</option>
                  <option value="Legal">Legal</option>
                  <option value="A3">A3</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#445175]">Orientation</span>
                <select
                  value={settings.orientation}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      orientation: e.target.value as PrintSettings['orientation'],
                    }))
                  }
                  className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E]"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#445175]">Color Mode</span>
                <select
                  value={settings.colorMode}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      colorMode: e.target.value as PrintSettings['colorMode'],
                    }))
                  }
                  className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E]"
                >
                  <option value="color">Color</option>
                  <option value="bw">Black &amp; White</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#445175]">Copies</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={settings.copies}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      copies: Math.max(1, Math.min(99, Number(e.target.value) || 1)),
                    }))
                  }
                  className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E] tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#445175]">Margins</span>
                <select
                  value={settings.margins}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      margins: e.target.value as PrintSettings['margins'],
                    }))
                  }
                  className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E]"
                >
                  <option value="normal">Normal</option>
                  <option value="narrow">Narrow</option>
                  <option value="none">None</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#445175]">Scaling</span>
                <select
                  value={settings.scaleMode}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      scaleMode: e.target.value as PrintSettings['scaleMode'],
                    }))
                  }
                  className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E]"
                >
                  <option value="fit">Fit to Page</option>
                  <option value="actual">Actual Size</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#445175]">Page Range</span>
                <select
                  value={settings.pageRangeMode}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      pageRangeMode: e.target.value as PrintSettings['pageRangeMode'],
                    }))
                  }
                  className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E]"
                >
                  <option value="all">All Pages</option>
                  <option value="odd">Odd Pages</option>
                  <option value="even">Even Pages</option>
                  <option value="custom">Custom</option>
                </select>
              </label>

              {settings.pageRangeMode === 'custom' && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs text-[#445175]">Custom Pages</span>
                  <input
                    type="text"
                    value={settings.customRange}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, customRange: e.target.value }))
                    }
                    placeholder="e.g. 1-3, 5"
                    className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3 py-2 text-[#070E2E] tabular-nums"
                  />
                </label>
              )}
            </div>

            <div className="flex flex-wrap gap-6 pt-2 text-sm text-[#445175]">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.duplex}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, duplex: e.target.checked }))
                  }
                  className="accent-[#0B27E5] w-4 h-4"
                />
                <span>Duplex (double-sided)</span>
              </label>

              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showPrintableArea}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, showPrintableArea: e.target.checked }))
                  }
                  className="accent-[#0B27E5] w-4 h-4"
                />
                <span>Show printable area guides</span>
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#EDF2FF] rounded-lg border border-[#070E2E]/10 p-6 min-h-[320px]">
            <div
              className={`bg-white text-[#070E2E] rounded border border-[#070E2E]/12 shadow-lg transition-all duration-300 relative overflow-hidden ${marginPad} ${
                isLandscape ? 'w-72 h-52' : 'w-52 h-72'
              } ${settings.colorMode === 'bw' ? 'grayscale' : ''}`}
            >
              <div
                className={`w-full h-full flex flex-col justify-between transition-transform duration-300 ${
                  settings.scaleMode === 'actual' ? 'scale-105' : 'scale-100'
                } ${
                  settings.showPrintableArea ? 'border border-dashed border-[#0B27E5] p-2' : ''
                }`}
              >
                <div>
                  <div
                    className="h-2.5 w-full mb-3 rounded-sm"
                    style={{ backgroundColor: previewDoc.accent }}
                  />
                  <div className="font-display font-bold text-xs truncate">
                    {previewDoc.name}
                  </div>
                  <div className="text-[10px] text-[#5A7065] mt-0.5 truncate">
                    {previewDoc.subtitle}
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-1 items-end h-16">
                    {[42, 68, 54, 92].map((h, idx) => (
                      <div
                        key={idx}
                        className="rounded-sm"
                        style={{
                          height: `${h}%`,
                          backgroundColor: idx === 3 ? '#2563EB' : previewDoc.accent,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5 mt-3">
                  <div className="h-1.5 w-full bg-[#DCE6E0] rounded" />
                  <div className="h-1.5 w-4/5 bg-[#DCE6E0] rounded" />
                  <div className="flex justify-between text-[9px] text-[#5A7065] pt-1 tabular-nums">
                    <span>{settings.paperSize}</span>
                    <span>{settings.duplex ? 'Duplex' : 'Single'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs text-[#445175] tabular-nums text-center">
              {settings.paperSize} · {settings.orientation} ·{' '}
              {settings.colorMode === 'color' ? 'Color' : 'B&W'} · {settings.copies}{' '}
              {settings.copies === 1 ? 'copy' : 'copies'} ·{' '}
              {settings.pageRangeMode === 'custom'
                ? `Pages ${settings.customRange}`
                : `${settings.pageRangeMode} pages`}
            </div>
          </div>
        </div>
      </article>

      {/* Scene 6 — Print */}
      <article
        ref={setRef('print')}
        data-scene="print"
        className="min-h-[80vh] flex items-center justify-end py-20"
      >
        <div className="max-w-lg bg-white/94 border border-[#070E2E]/12 rounded-xl p-8 shadow-sm">
          <div className="text-xs font-semibold text-[#0B27E5] mb-3">06 · Print</div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
            From pixels to paper.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
            Once confirmed, job data moves directly into the connected printer spooler.
            Internal rollers feed the sheet cleanly past the imaging carriage and out to the tray.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handlePrint}
              disabled={printStatus === 'printing'}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <Printer size={16} />
              <span>
                {printStatus === 'printing'
                  ? 'Printing Demonstration…'
                  : 'Run Print Animation'}
              </span>
            </button>

            {printStatus === 'done' && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B27E5]">
                <Check size={16} />
                <span>Sheet delivered</span>
              </span>
            )}
          </div>
        </div>
      </article>

      {/* Scene 7 — Reset */}
      <article
        ref={setRef('reset')}
        data-scene="reset"
        className="min-h-[76vh] flex items-center py-20"
      >
        <div className="max-w-lg bg-white/94 border border-[#070E2E]/12 rounded-xl p-8 shadow-sm">
          <div className="text-xs font-semibold text-[#0B27E5] mb-3">07 · Reset</div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
            Ready for the next person.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
            When the print job finishes or the timer expires, temporary session uploads
            clear automatically and a brand-new QR code replaces the old link.
          </p>

          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#070E2E] bg-[#EDF2FF] hover:bg-[#dce8e0] border border-[#070E2E]/12 rounded-md transition-colors whitespace-nowrap"
          >
            <RotateCcw size={15} />
            <span>Reset Demo Session</span>
          </button>
        </div>
      </article>
    </div>
  );
}
