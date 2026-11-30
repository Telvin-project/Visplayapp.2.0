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

  const wasDismissed = () => {
    try {
      return localStorage.getItem('visplay-install-dismissed') === '1';
    } catch {
      return false;
    }
  };

  const removeBanner = () => {
    document.getElementById('visplay-install-banner')?.remove();
  };

  const showInstallBanner = () => {
    if (!deferredPrompt || isInstalled() || wasDismissed()) return;
    if (document.getElementById('visplay-install-banner')) return;

    const banner = document.createElement('aside');
    banner.id = 'visplay-install-banner';
    banner.setAttribute('role', 'button');
    banner.setAttribute('tabindex', '0');
    banner.setAttribute('aria-label', 'Install VisPlay');
    banner.title = 'Add VisPlay to your phone';
    banner.style.cssText = [
      'position:fixed','z-index:99999','top:8px','left:12px','right:12px',
      'height:48px','box-sizing:border-box','display:flex','align-items:center',
      'gap:9px','padding:5px 10px','overflow:hidden','border:1px solid #26334b',
      'border-radius:12px','background:rgba(16,24,39,.97)','color:#fff',
      'box-shadow:0 5px 18px #0008','font:600 12px system-ui','cursor:pointer',
      'backdrop-filter:blur(12px)','-webkit-backdrop-filter:blur(12px)'
    ].join(';');

    banner.innerHTML = `
      <img src="/visplay-symbol.png" alt="" style="width:28px;height:28px;flex:0 0 28px;border-radius:7px;object-fit:cover">
      <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2">
        <strong style="font-size:12px;font-weight:750">Install VisPlay</strong>
        <span style="margin-left:6px;color:#aab7cc;font-size:11px;font-weight:400">Add to your phone</span>
      </span>
      <span aria-hidden="true" style="color:#67e8f9;font-size:11px;font-weight:700;white-space:nowrap">＋</span>
      <button id="visplay-install-close" type="button" aria-label="Dismiss install invitation" style="width:26px;height:26px;flex:0 0 26px;border:0;border-radius:7px;background:transparent;color:#9caec6;font-size:19px;line-height:1;cursor:pointer">×</button>
    `;

    const triggerInstall = async () => {
      if (!deferredPrompt) {
        removeBanner();
        return;
      }
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      try {
        await promptEvent.prompt();
        await promptEvent.userChoice;
      } catch (error) {
        console.warn('VisPlay installation prompt could not be opened:', error);
      } finally {
        removeBanner();
      }
    };

    banner.addEventListener('click', event => {
      if ((event.target as HTMLElement).closest('#visplay-install-close')) return;
      void triggerInstall();
    });
    banner.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        void triggerInstall();
      }
    });
    banner.querySelector('#visplay-install-close')?.addEventListener('click', event => {
      event.stopPropagation();
      try {
        localStorage.setItem('visplay-install-dismissed', '1');
      } catch {
        // Dismissal still applies for this page view if storage is unavailable.
      }
      removeBanner();
    });

    document.body.appendChild(banner);
  };

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event as InstallPromptEvent;
    showInstallBanner();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removeBanner();
  });
}

registerInstallPrompt();
createRoot(document.getElementById('root')!).render(<App />);
