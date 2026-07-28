self.addEventListener('notificationclick', function(event) {
  if (event.action === 'stop-timer') {
    event.notification.close();
    event.waitUntil((async () => {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open('WorkTimeTrackerDB', 1);
        
        req.onsuccess = (e) => {
          const db = e.target.result;
          const tx = db.transaction(['appState', 'userProfile', 'shifts'], 'readwrite');
          
          const appStateStore = tx.objectStore('appState');
          const userProfileStore = tx.objectStore('userProfile');
          const shiftsStore = tx.objectStore('shifts');
          
          appStateStore.get('current_timer').onsuccess = (eState) => {
            const appState = eState.target.result;
            if (!appState || !appState.isTracking || !appState.currentStartTime) {
               resolve();
               return;
            }
            
            userProfileStore.get('me').onsuccess = (eProf) => {
              const profile = eProf.target.result;
              
              const endTime = Date.now();
              const startTime = appState.currentStartTime;
              const durationMs = endTime - startTime;
              const durationMinutes = Math.floor(durationMs / 60000);
              const rate = profile ? profile.defaultRate : 0;
              const totalAmount = (durationMinutes / 60) * rate;
              
              // 1. Add shift
              shiftsStore.add({
                startTime,
                endTime,
                durationMinutes,
                rate,
                totalAmount,
                note: ''
              });
              
              // 2. Update appState
              appState.isTracking = false;
              appState.currentStartTime = null;
              appStateStore.put(appState);
              
              // 3. Show new notification
              self.registration.showNotification('✅ Đã kết thúc ca làm', {
                body: `Đã lưu ca làm: ${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m. Thu nhập: ${Math.floor(totalAmount).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".")} đ`,
                icon: '/pwa-192x192.png',
                tag: 'timer-status'
              });
              
              // 4. Send message to any open clients to reload data
              self.clients.matchAll().then(clients => {
                clients.forEach(client => client.postMessage('RELOAD_DATA'));
              });
              
              resolve();
            };
          };
        };
        req.onerror = () => reject();
      });
    })());
  } else {
    // If user clicks the notification body (not the button), open the app
    event.notification.close();
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then(windowClients => {
        for (var i = 0; i < windowClients.length; i++) {
          var client = windowClients[i];
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
    );
  }
});
