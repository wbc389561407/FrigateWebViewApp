import { STORAGE_KEYS, getItem, setItem, getAppVersion } from './storage.js'

const GITHUB_API_LATEST = 'https://api.github.com/repos/wbc389561407/FrigateWebViewApp/releases/latest'
let alreadyChecked = false

export function checkForUpdate() {
  if (alreadyChecked) return
  alreadyChecked = true

  uni.request({
    url: GITHUB_API_LATEST,
    method: 'GET',
    header: { 'Accept': 'application/vnd.github.v3+json' },
    timeout: 10000,
    success: (res) => {
      if (res.statusCode !== 200) return
      const data = res.data
      if (!data) return

      const latestTag = data.tag_name
      if (!latestTag) return

      let downloadUrl = data.html_url
      if (data.assets && data.assets.length > 0) {
        downloadUrl = data.assets[0].browser_download_url
      }

      setItem(STORAGE_KEYS.LATEST_VERSION, latestTag)
      setItem(STORAGE_KEYS.LATEST_VERSION_URL, downloadUrl)

      const currentVersion = 'v' + getAppVersion()
      if (!isNewerVersion(latestTag, currentVersion)) return

      const skipUpdate = getItem(STORAGE_KEYS.SKIP_UPDATE)
      if (!skipUpdate) {
        showUpdateDialog(latestTag, currentVersion, downloadUrl)
      }
    },
    fail: () => {}
  })
}

function showUpdateDialog(latestVersion, currentVersion, downloadUrl) {
  uni.showModal({
    title: '发现新版本',
    content: `发现新版本 ${latestVersion}\n当前版本 ${currentVersion}\n\n是否前往下载？`,
    confirmText: '去下载',
    cancelText: '稍后',
    success: (res) => {
      if (res.confirm) {
        // #ifdef APP-PLUS
        plus.runtime.openURL(downloadUrl)
        // #endif
      }
    }
  })
}

function isNewerVersion(latest, current) {
  try {
    const latestParts = latest.replace('v', '').split('.')
    const currentParts = current.replace('v', '').split('.')
    const len = Math.max(latestParts.length, currentParts.length)
    for (let i = 0; i < len; i++) {
      const l = i < latestParts.length ? parseInt(latestParts[i]) : 0
      const c = i < currentParts.length ? parseInt(currentParts[i]) : 0
      if (l > c) return true
      if (l < c) return false
    }
  } catch (e) {
    return false
  }
  return false
}
