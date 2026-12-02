// 存储键常量（对应 MainActivity 中的 KEY_* 常量）
export const STORAGE_KEYS = {
  LAST_URL: 'last_url',
  SAVED_USERNAME: 'saved_username',
  SAVED_PASSWORD: 'saved_password',
  SKIP_UPDATE: 'skip_update',
  LATEST_VERSION: 'latest_version',
  LATEST_VERSION_URL: 'latest_version_url'
}

export const DEFAULT_URL = 'https://192.168.5.18:8971/'

export function getItem(key) {
  return uni.getStorageSync(key)
}

export function setItem(key, value) {
  uni.setStorageSync(key, value)
}

export function removeItem(key) {
  uni.removeStorageSync(key)
}

export function getAppVersion() {
  // #ifdef APP-PLUS
  return plus.runtime.version || '1.0'
  // #endif
  return '1.0'
}
