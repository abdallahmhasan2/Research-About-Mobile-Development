import { useState } from 'react';
import { X, Download, Copy, Check, Smartphone, Laptop, ExternalLink, ChevronDown } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { generateFlutterMainDart, generatePubspecYaml } from '../utils/flutterGenerator';

interface AndroidAppSheetProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

type PlatformTab = 'android' | 'ios' | 'desktop';

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AndroidAppSheet({ open, onClose, onNotify }: AndroidAppSheetProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformTab>(
    isIOS ? 'ios' : isAndroid ? 'android' : 'android'
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedDart, setCopiedDart] = useState(false);
  const [showDevExport, setShowDevExport] = useState(false);

  if (!open) return null;

  const isInIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  const appUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  const handleInstall = async () => {
    const ok = await install();
    if (ok) {
      onNotify('DevAtlas installed to your device');
      onClose();
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedLink(true);
      onNotify('App link copied');
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      onNotify('Copy the URL from your browser address bar');
    }
  };

  const handleCopyDart = async () => {
    try {
      await navigator.clipboard.writeText(generateFlutterMainDart());
      setCopiedDart(true);
      onNotify('Copied Flutter main.dart');
      window.setTimeout(() => setCopiedDart(false), 2000);
    } catch {
      onNotify('Unable to copy automatically — use Download main.dart');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-sheet-title"
    >
      <button
        type="button"
        aria-label="Close install dialog"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] cursor-pointer"
      />

      <div className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto border border-slate-200">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" aria-hidden="true" />
        </div>

        <div className="px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <img
              src="./icon.svg"
              alt="DevAtlas app icon"
              className="w-10 h-10 rounded-xl shrink-0"
            />
            <div>
              <h2 id="install-sheet-title" className="text-base font-bold text-slate-900">
                Install DevAtlas
              </h2>
              <p className="text-xs text-slate-500">
                Full-screen app · Works offline · No app store needed
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Primary instant install CTA when supported */}
          {isInstalled ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-medium text-emerald-800">
              DevAtlas is already installed and running as an app on this device.
            </div>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={handleInstall}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Install DevAtlas Now
            </button>
          ) : (
            <div className="space-y-3">
              {isInIframe && (
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span>
                    To see the browser install button, open DevAtlas directly outside the preview frame.
                  </span>
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    Open App
                  </a>
                </div>
              )}

              {/* Device selector */}
              <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedPlatform('android')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    selectedPlatform === 'android'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  Android
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlatform('ios')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    selectedPlatform === 'ios'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  iPhone
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlatform('desktop')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    selectedPlatform === 'desktop'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                  Desktop
                </button>
              </div>

              {selectedPlatform === 'android' && (
                <ol className="space-y-2.5 text-sm text-slate-700 leading-relaxed pl-5 list-decimal">
                  <li>Open DevAtlas in <strong>Chrome</strong> (or Edge / Samsung Internet) on your Android phone.</li>
                  <li>Tap the <strong>⋮ menu</strong> in the top-right corner.</li>
                  <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  <li>Confirm to place the DevAtlas icon on your home screen.</li>
                </ol>
              )}

              {selectedPlatform === 'ios' && (
                <ol className="space-y-2.5 text-sm text-slate-700 leading-relaxed pl-5 list-decimal">
                  <li>Open DevAtlas in <strong>Safari</strong> on your iPhone or iPad.</li>
                  <li>Tap the <strong>Share</strong> icon at the bottom of the screen.</li>
                  <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> in the top-right corner.</li>
                </ol>
              )}

              {selectedPlatform === 'desktop' && (
                <ol className="space-y-2.5 text-sm text-slate-700 leading-relaxed pl-5 list-decimal">
                  <li>Open DevAtlas in <strong>Chrome</strong> or <strong>Edge</strong>.</li>
                  <li>Click the <strong>Install icon</strong> on the right side of the address bar.</li>
                  <li>Click <strong>Install</strong> to launch DevAtlas in its own app window.</li>
                </ol>
              )}
            </div>
          )}

          {/* Copy link utility for sending to phone */}
          {!isInstalled && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 truncate">
                Need to open this on your phone?
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-800 border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copy App Link
                  </>
                )}
              </button>
            </div>
          )}

          {/* Discreet collapsible Flutter developer export */}
          <div className="border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setShowDevExport((v) => !v)}
              className="w-full flex items-center justify-between py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <span>Developer option: Export Flutter source code</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showDevExport ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {showDevExport && (
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile('main.dart', generateFlutterMainDart());
                      onNotify('Downloaded main.dart');
                    }}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    main.dart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile('pubspec.yaml', generatePubspecYaml());
                      onNotify('Downloaded pubspec.yaml');
                    }}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    pubspec.yaml
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDart}
                  className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 border border-blue-200 hover:bg-blue-50 rounded-lg cursor-pointer"
                >
                  {copiedDart ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Copied main.dart
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy main.dart
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
