const CACHE_NAME = 'pdf-tools-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/assets/css/all.min.css',
    '/assets/js/core/utils.js',
    '/assets/js/core/icons.js',
    '/assets/js/core/ui-init.js',
    '/pages/merge-pdf.html',
    '/pages/split-pdf.html',
    '/pages/compress-image.html',
    '/pages/image-to-pdf.html',
    '/pages/zip-tool.html',
    '/pages/pdf-viewer.html',
    '/pages/watermark-pdf.html',
    '/assets/js/tools/merge.js',
    '/assets/js/tools/split.js',
    '/assets/js/tools/compress.js',
    '/assets/js/tools/img2pdf.js',
    '/assets/js/tools/zip.js',
    '/assets/js/tools/viewer.js',
    '/assets/js/tools/watermark.js'
];

// CDN libraries to cache
const CDN_LIBRARIES = [
    'https://unpkg.com/pdf-lib/dist/pdf-lib.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/compressorjs/1.2.1/compressor.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Caching app assets');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') return;

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            // Clone the request
            const fetchRequest = event.request.clone();

            return fetch(fetchRequest).then((response) => {
                // Check if valid response
                if (!response || response.status !== 200 || response.type !== 'basic') {
                    // Cache CDN libraries
                    if (CDN_LIBRARIES.some(lib => event.request.url.includes(lib))) {
                        return caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, response.clone());
                            return response;
                        });
                    }
                    return response;
                }

                // Clone the response
                const responseToCache = response.clone();

                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache);
                });

                return response;
            });
        })
    );
});
