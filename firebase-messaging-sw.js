importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"AIzaSyAUSY3-Ly1vUp6gpVEH_Af5TaxkJ5qXeeI",authDomain:"vizumake.firebaseapp.com",projectId:"vizumake",storageBucket:"vizumake.firebasestorage.app",messagingSenderId:"1086984514489",appId:"1:1086984514489:web:8081108a56934d80316468"});
firebase.messaging().onBackgroundMessage(payload=>{
 if(payload.notification)return;
 return self.registration.showNotification('VizuMake',{body:'Você tem uma nova atualização. Abra o aplicativo para conferir.',tag:'vizumake-update'});
});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const c of list){if(new URL(c.url).origin===self.location.origin)return c.focus();}return clients.openWindow('/');}));});
