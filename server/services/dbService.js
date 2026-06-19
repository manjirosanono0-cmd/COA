// ─────────────────────────────────────────────
// Database Service – Abstraktionsschicht
//
// Wechsel zwischen In-Memory (Default), Supabase oder Firebase
// durch Ändern der Umgebungsvariable DB_TYPE.
//
// Jede Daten-Backend-Implementierung muss dasselbe Interface exportieren:
//   saveUser, findUserByEmail, getUser,
//   createRoom, getRoom, findRoomByCode, getActiveRooms,
//   addPlayerToRoom, removePlayerFromRoom, getRoomPlayers,
//   saveMessage,
//   saveCharacter, getCharacter, updateCharacter
// ─────────────────────────────────────────────

const DB_TYPE = process.env.DB_TYPE || 'memory';

let db;

switch (DB_TYPE) {
  case 'supabase':
    db = await import('./dbSupabase.js').then((m) => m.default);
    break;
  case 'firebase':
    db = await import('./dbFirebase.js').then((m) => m.default);
    break;
  case 'memory':
  default:
    db = await import('./dbMemory.js').then((m) => m.default);
    break;
}

export { db };
