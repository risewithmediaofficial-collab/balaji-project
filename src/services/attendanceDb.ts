import { openDB } from 'idb';
import { Attendance } from '../types';

const DB_NAME = 'attendance_db';
const STORE_NAME = 'offline_queue';

export const initOfflineDB = async () => {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    },
  });
};

export const queueAttendanceOffline = async (attendance: Omit<Attendance, 'id'>) => {
  const db = await initOfflineDB();
  await db.add(STORE_NAME, { ...attendance, offline: true });
};

export const getQueuedAttendance = async () => {
  const db = await initOfflineDB();
  return db.getAll(STORE_NAME);
};

export const clearQueuedAttendance = async (id: number) => {
  const db = await initOfflineDB();
  await db.delete(STORE_NAME, id);
};
