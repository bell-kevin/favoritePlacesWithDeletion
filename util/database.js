import * as SQLite from 'expo-sqlite';

import { Place } from '../models/place';

// expo-sqlite removed openDatabase() and its transaction API, so the
// database is opened once with the async API and shared by every call.
let databasePromise;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('places.db').catch((error) => {
      databasePromise = undefined;
      throw error;
    });
  }
  return databasePromise;
}

function toPlace(row) {
  return new Place(
    row.title,
    row.imageUri,
    { address: row.address, lat: row.lat, lng: row.lng },
    row.id
  );
}

export async function init() {
  const database = await getDatabase();
  await database.execAsync(
    `CREATE TABLE IF NOT EXISTS places (
      id INTEGER PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      imageUri TEXT NOT NULL,
      address TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL
    )`
  );
}

export async function insertPlace(place) {
  const database = await getDatabase();
  return database.runAsync(
    'INSERT INTO places (title, imageUri, address, lat, lng) VALUES (?, ?, ?, ?, ?)',
    [
      place.title,
      place.imageUri,
      place.address,
      place.location.lat,
      place.location.lng,
    ]
  );
}

export async function fetchPlaces() {
  const database = await getDatabase();
  const rows = await database.getAllAsync(
    'SELECT * FROM places ORDER BY id DESC'
  );
  return rows.map(toPlace);
}

export async function fetchPlaceDetails(id) {
  const database = await getDatabase();
  const row = await database.getFirstAsync(
    'SELECT * FROM places WHERE id = ?',
    [id]
  );
  if (!row) {
    throw new Error(`No place found with id ${id}`);
  }
  return toPlace(row);
}

export async function deleteFirstPlace() {
  const database = await getDatabase();
  return database.runAsync(
    'DELETE FROM places WHERE id = (SELECT MAX(id) FROM places)'
  );
}
