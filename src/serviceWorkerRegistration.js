// This optional code is used to register a service worker.
// register() is not called by default.

// This lets the app load faster on subsequent visits in production, and gives
// it offline capabilities. However, it also means that developers (and users)
// will only see deployed updates on subsequent visits to a page, after all the
// existing tabs open on the page have been closed, since previously cached
// resources are updated in the background.

// To learn more about the benefits of this model and instructions on how to
// opt-in, read https://cra.link/PWA

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
    // [::1] is the IPv6 localhost address.
    window.location.hostname === '[::1]' ||
    // 127.0.0.0/8 are considered localhost for IPv4.
    window.location.hostname.match(/^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/)
);

export function register(config) {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    // The URL constructor is available in all browsers that support SW.
    const publicUrl = new URL(import.meta.env.BASE_URL || '/', window.location.href);
    if (publicUrl.origin !== window.location.origin) {
      // Our service worker won't work if BASE_URL is on a different origin
      // from what our page is served on. This might happen if a CDN is used to
      // serve assets; see https://github.com/facebook/create-react-app/issues/2374
      return;
    }

    const start = () => {
      const swUrl = '/service-worker.js';

      if (isLocalhost) {
        // This is running on localhost. Let's check if a service worker still exists or not.
        checkValidServiceWorker(swUrl, config);

        // Add some additional logging to localhost, pointing developers to the
        // service worker/PWA documentation.
        navigator.serviceWorker.ready.then(() => {
          console.log(
            'This web app is being served cache-first by a service ' +
              'worker. To learn more, visit https://cra.link/PWA'
          );
        });
      } else {
        // Is not localhost. Just register service worker
        registerValidSW(swUrl, config);
      }
    };

    // Opened from the offline copy, the page can finish loading before React
    // gets here. Waiting for "load" then would skip every update.
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
  }
}

let _updateIntervalId = null;

/**
 * Switches to a downloaded version, and reloads once it is running. It can take
 * a while, because the old version first finishes its open requests. A reload
 * before that gets the old page with the new files.
 *
 * @param {number} [within] Do not reload later than this many ms from now. The
 *   next open then has the new version.
 */
export function switchToWorker(worker, within = Infinity) {
  const start = Date.now();
  if (!worker || worker.state === 'activated') {
    window.location.reload();
    return;
  }
  worker.addEventListener('statechange', () => {
    if (worker.state === 'activated' && Date.now() - start <= within) window.location.reload();
  });
  worker.postMessage({ type: 'SKIP_WAITING' });
}

function registerValidSW(swUrl, config) {
  navigator.serviceWorker
    .register(swUrl)
    .then((registration) => {
      // Downloaded last time but never started. The app was only just opened,
      // so switching now does not interrupt a match.
      if (registration.waiting && navigator.serviceWorker.controller) {
        switchToWorker(registration.waiting, 10_000);
        return;
      }

      // Phones keep the app in the background for days. Look for a new version
      // when it comes back.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      });

      // Check every hour if an update is available.
      // Guard prevents stacking if registerValidSW is called more than once.
      if (_updateIntervalId === null) {
        _updateIntervalId = setInterval(() => {
          registration.update();
          console.log('Checking for updates...');
        }, 1000 * 60 * 60);
      }

      const watchInstall = () => {
        const installingWorker = registration.installing;
        if (installingWorker == null) {
          return;
        }
        installingWorker.onstatechange = () => {
          if (installingWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              // The new version is downloaded. The old one keeps running until
              // the user accepts, or until the app is opened again.
              console.log('New content is available.');

              // Execute callback
              if (config && config.onUpdate) {
                config.onUpdate(registration);
              }
            } else {
              // At this point, everything has been precached.
              // It's the perfect time to display a
              // "Content is cached for offline use." message.
              console.log('Content is cached for offline use.');

              // Execute callback
              if (config && config.onSuccess) {
                config.onSuccess(registration);
              }
            }
          }
        };
      };
      registration.onupdatefound = watchInstall;
      // The browser also checks on its own when a page opens, and that download
      // can start before we get here.
      watchInstall();
    })
    .catch((error) => {
      console.error('Error during service worker registration:', error);
    });
}

function checkValidServiceWorker(swUrl, config) {
  // Check if the service worker can be found. If it can't reload the page.
  fetch(swUrl, {
    headers: { 'Service-Worker': 'script' },
  })
    .then((response) => {
      // Ensure service worker exists, and that we really are getting a JS file.
      const contentType = response.headers.get('content-type');
      if (
        response.status === 404 ||
        (contentType != null && contentType.indexOf('javascript') === -1)
      ) {
        // No service worker found. Probably a different app. Reload the page.
        navigator.serviceWorker.ready.then((registration) => {
          registration.unregister().then(() => {
            window.location.reload();
          });
        });
      } else {
        // Service worker found. Proceed as normal.
        registerValidSW(swUrl, config);
      }
    })
    .catch(() => {
      console.log('No internet connection found. App is running in offline mode.');
    });
}

export function unregister() {
  if (_updateIntervalId !== null) {
    clearInterval(_updateIntervalId);
    _updateIntervalId = null;
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error(error.message);
      });
  }
}
