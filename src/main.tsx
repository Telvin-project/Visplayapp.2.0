import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

function registerInstallPrompt() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(error =>
      console.warn('VisPlay background notification support is unavailable:', error)
    );
  });

  let deferredPrompt: InstallPromptEvent | null = null;
  const isInstalled = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

  const showInstallBanner = () => {
    if (isInstalled() || localStorage.getItem('visplay-install-dismissed') === '1') return;
    if (document.getElementById('visplay-install-banner')) return;
    const banner = document.createElement('aside');
    banner.id = 'visplay-install-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Install VisPlay');
    banner.style.cssText = 'position:fixed;z-index:99999;top:10px;left:12px;right:12px;display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid #26334b;border-radius:16px;background:#101827;color:#fff;box-shadow:0 12px 36px #0009;font:600 14px system-ui';
    banner.innerHTML = '<img src="/visplay-symbol.png" alt="" style="width:42px;height:42px;border-radius:10px;object-fit:cover"><span style="flex:1;min-width:0"><strong style="display:block">Install VisPlay</strong><small style="display:block;color:#aab7cc;font-weight:400">Add VisPlay to your phone for quick access</small></span><a id="visplay-apk-download" href="https://github.com/Telvin-project/Visplayapp.2.0/releases/download/android-latest/app-debug.apk" style="text-decoration:none;border-radius:10px;padding:10px 12px;background:linear-gradient(100deg,#06b6d4,#2563eb);color:white;font-weight:800;white-space:nowrap">Download APK</a><button id="visplay-install-action" style="border:1px solid #42516b;border-radius:10px;padding:10px 11px;background:#1c2940;color:white;font-weight:700">Install Web</button><button id="visplay-install-close" aria-label="Close" style="border:0;background:transparent;color:#9caec6;font-size:22px;padding:0 4px">×</button>';
    document.body.appendChild(banner);
    banner.querySelector('#visplay-install-close')?.addEventListener('click', () => {
      localStorage.setItem('visplay-install-dismissed', '1');
      banner.remove();
    });
    banner.querySelector('#visplay-install-action')?.addEventListener('click', async () => {
      if (deferredPrompt) {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') banner.remove();
        deferredPrompt = null;
      } else {
        const message = /Android/i.test(navigator.userAgent)
          ? 'In Chrome, open the menu (⋮) and choose “Install app” or “Add to Home screen”.'
          : 'Use your browser menu, then choose “Add to Home Screen”.';
        window.alert(message);
      }
    });
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as InstallPromptEvent;
    showInstallBanner();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    document.getElementById('visplay-install-banner')?.remove();
  });
  window.addEventListener('load', () => {
    if (!isInstalled()) window.setTimeout(showInstallBanner, 1800);
  });
}

registerInstallPrompt();
createRoot(document.getElementById('root')!).render(<App />);
