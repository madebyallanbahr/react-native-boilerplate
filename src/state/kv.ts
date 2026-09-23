import Storage from 'expo-sqlite/kv-store';

/** Key-value storage on iOS/Android: the SQLite kv-store (AsyncStorage-compatible). */
export const kv = {
  getItem: (key: string) => Storage.getItem(key),
  setItem: (key: string, value: string) => Storage.setItem(key, value),
  removeItem: (key: string) => Storage.removeItem(key),
};
