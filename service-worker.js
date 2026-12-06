
"use strict";

const CACHE_NAME = "wisebiz-uganda-v1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json"
];

// Install and cache application files
self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                return cache.addAll(APP_FILES);
            })
            .then(function() {
                return self.skipWaiting();
            })
    );
});

// Activate the new service worker
self.addEventListener("activate", function(event) {
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames
                    .filter(function(name) {
                        return name.startsWith("wisebiz-uganda-") &&
                               name !== CACHE_NAME;
                    })
                    .map(function(name) {
                        return caches.delete(name);
                    })
            );
        }).then(function() {
            return self.clients.claim();
        })
    );
});

// Handle requests when online or offline
self.addEventListener("fetch", function(event) {
    if (event.request.method !== "GET") {
        return;
    }

    const requestURL = new URL(event.request.url);

    if (requestURL.origin !== self.location.origin) {
        return;
    }

    // For website navigation, try network first
    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request)
                .then(function(response) {
                    if (response.ok) {
                        const copy = response.clone();

                        caches.open(CACHE_NAME).then(function(cache) {
                            cache.put("./index.html", copy);
                        });
                    }

                    return response;
                })
                .catch(function() {
                    return caches.match("./index.html");
                })
        );

        return;
    }

    // For other application files, use cache first
    event.respondWith(
        caches.match(event.request).then(function(cachedResponse) {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request);
        })
    );
});
