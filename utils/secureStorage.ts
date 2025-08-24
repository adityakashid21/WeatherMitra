// Lightweight secure storage wrapper
// Tries to use react-native-encrypted-storage if available; falls back to AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

let EncryptedStorage: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  EncryptedStorage = require('react-native-encrypted-storage');
} catch (_) {
  EncryptedStorage = null;
}

export const secureStorage = {
  async setItem(key: string, value: string): Promise<void> {
    if (EncryptedStorage?.setItem) {
      await EncryptedStorage.setItem(key, value);
      return;
    }
    await AsyncStorage.setItem(key, value);
  },
  async getItem(key: string): Promise<string | null> {
    if (EncryptedStorage?.getItem) {
      return await EncryptedStorage.getItem(key);
    }
    return await AsyncStorage.getItem(key);
  },
  async removeItem(key: string): Promise<void> {
    if (EncryptedStorage?.removeItem) {
      await EncryptedStorage.removeItem(key);
      return;
    }
    await AsyncStorage.removeItem(key);
  },
};
