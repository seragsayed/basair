/* sw2.js — بقايا: مفيش أي تحكم ولا reload */
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => { e.waitUntil(self.registration.unregister().catch(()=>{})); });
