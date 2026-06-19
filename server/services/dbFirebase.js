// ─────────────────────────────────────────────
// Firebase DB-Adapter
//
// Setze in .env:
//   DB_TYPE=firebase
//   FIREBASE_PROJECT_ID=dein-projekt
//   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
//   FIREBASE_CLIENT_EMAIL=firebase-adminsdk@dein-projekt.iam.gserviceaccount.com
//
// Installiere: npm install firebase-admin
// ─────────────────────────────────────────────

// import admin from 'firebase-admin';
//
// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert({
//       projectId: process.env.FIREBASE_PROJECT_ID,
//       privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
//       clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
//     }),
//   });
// }
// const firestore = admin.firestore();

const dbFirebase = {
  async saveUser(user) {
    // await firestore.collection('users').doc(user.id).set(user);
    console.log('[firebase] saveUser – nicht implementiert');
  },
  async findUserByEmail(email) {
    // const snap = await firestore.collection('users').where('email', '==', email).get();
    // if (snap.empty) return null;
    // return { id: snap.docs[0].id, ...snap.docs[0].data() };
    return null;
  },
  async getUser(id) {
    // const doc = await firestore.collection('users').doc(id).get();
    // if (!doc.exists) return null;
    // return { id: doc.id, ...doc.data() };
    return null;
  },
  async createRoom(room) {
    // const ref = firestore.collection('rooms').doc(room.id);
    // await ref.set(room);
    // return room;
    return room;
  },
  async getRoom(id) {
    // const doc = await firestore.collection('rooms').doc(id).get();
    // if (!doc.exists) return null;
    // return { id: doc.id, ...doc.data() };
    return null;
  },
  async findRoomByCode(code) {
    // const snap = await firestore.collection('rooms').where('code', '==', code).get();
    // if (snap.empty) return null;
    // return { id: snap.docs[0].id, ...snap.docs[0].data() };
    return null;
  },
  async getActiveRooms() {
    // const snap = await firestore.collection('rooms').where('isActive', '==', true).get();
    // return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return [];
  },
  async addPlayerToRoom(roomId, player) {
    // await firestore.collection('rooms').doc(roomId).collection('players').doc(player.id).set(player);
  },
  async removePlayerFromRoom(roomId, userId) {
    // await firestore.collection('rooms').doc(roomId).collection('players').doc(userId).delete();
  },
  async getRoomPlayers(roomId) {
    // const snap = await firestore.collection('rooms').doc(roomId).collection('players').get();
    // return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return [];
  },
  async saveMessage(roomId, msg) {
    // await firestore.collection('rooms').doc(roomId).collection('messages').add(msg);
  },
  async saveCharacter(character) {
    // await firestore.collection('characters').doc(`${character.userId}_${character.roomId}`).set(character);
  },
  async getCharacter(userId, roomId) {
    // const doc = await firestore.collection('characters').doc(`${userId}_${roomId}`).get();
    // if (!doc.exists) return null;
    // return { id: doc.id, ...doc.data() };
    return null;
  },
  async updateCharacter(userId, roomId, data) {
    // await firestore.collection('characters').doc(`${userId}_${roomId}`).update(data);
  },
};

export default dbFirebase;
