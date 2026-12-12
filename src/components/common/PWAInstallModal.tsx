import { useState } from 'react';
import { Smartphone, Download, Share2, PlusSquare, Monitor, CheckCircle, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PWAInstallModal({ isOpen, onClose }: PWAInstallModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [justInstalled, setJustInstalled] = useState(false);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) {
        setJustInstalled(true);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-black hover:bg-slate-100 transition-colors"
          title="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center font-bold shadow-sm">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Install Olympus Fitness App
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Progressive Web App · Fast & Offline Ready
            </p>
          </div>
        </div>

        {isInstalled || justInstalled ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2 my-2">
            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
            <h4 className="text-sm font-bold text-emerald-900">App Is Installed</h4>
            <p className="text-xs text-emerald-700">
              Olympus Fitness Gym is installed and available from your home screen or application launcher.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors"
            >
              Continue
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Install Olympus Fitness Gym on your phone, tablet, or desktop for instant full-screen access, quick check-in at the front desk, and workout tracking anytime.
            </p>

            {/* Direct 1-Click Install Button if supported */}
            {isInstallable && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full py-2.5 px-4 bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Add to Home Screen / Install Now</span>
              </button>
            )}

            {/* Step-by-step Guides for Different Platforms */}
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50 text-xs">
              {/* iPhone / iPad Guide */}
              <div className="p-3 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Smartphone className="w-3.5 h-3.5 text-slate-700" />
                  <span>On iPhone & iPad (Safari)</span>
                  {isIOS && (
                    <span className="text-[10px] font-mono bg-black text-white px-1.5 py-0.2 rounded font-medium">
                      Your Device
                    </span>
                  )}
                </div>
                <ol className="text-[11px] text-slate-600 space-y-1 pl-5 list-decimal">
                  <li>
                    Tap the <strong className="text-slate-900 inline-flex items-center gap-0.5"><Share2 className="w-3 h-3 inline" /> Share</strong> icon in the bottom Safari toolbar.
                  </li>
                  <li>
                    Scroll down and select <strong className="text-slate-900 inline-flex items-center gap-0.5"><PlusSquare className="w-3 h-3 inline" /> Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong>Add</strong> in the top right corner.
                  </li>
                </ol>
              </div>

              {/* Android / Chrome Guide */}
              <div className="p-3 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Smartphone className="w-3.5 h-3.5 text-slate-700" />
                  <span>On Android (Chrome / Samsung Internet)</span>
                </div>
                <ol className="text-[11px] text-slate-600 space-y-1 pl-5 list-decimal">
                  <li>
                    Tap the <strong>three dots (⋮)</strong> browser menu in the top right.
                  </li>
                  <li>
                    Tap <strong>Install app</strong> or <strong>Add to Home Screen</strong>.
                  </li>
                </ol>
              </div>

              {/* Desktop Guide */}
              <div className="p-3 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Monitor className="w-3.5 h-3.5 text-slate-700" />
                  <span>On Mac / Windows / Chromebook (Chrome / Edge)</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Click the <strong>Install</strong> icon in the browser address bar (right side) or select <strong>Menu → Install Olympus Fitness Gym</strong>.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
