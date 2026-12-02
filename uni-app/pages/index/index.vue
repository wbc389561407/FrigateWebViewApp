<template>
  <view class="container">
    <!-- 标题 -->
    <text class="title">Frigate</text>
    <!-- 版本号 -->
    <text class="version">当前版本: {{ currentVersion }}</text>
    <!-- URL 标签 -->
    <text class="url-label">请输入服务器地址：</text>
    <!-- URL 输入框 -->
    <input
      class="url-input"
      type="text"
      v-model="urlInput"
      placeholder="https://192.168.x.x:8971"
      :adjust-position="true"
    />
    <!-- 连接按钮 -->
    <button class="connect-btn" @click="connectToServer">连接</button>
    <!-- 底部区域 -->
    <view class="bottom">
      <!-- 更新提示 -->
      <text
        v-if="updateInfo.visible"
        class="update-indicator"
        @click="openUpdateUrl"
      >{{ updateInfo.text }}</text>
      <!-- GitHub 链接 -->
      <text class="github-link" @click="openGithub">GitHub 求个 Star -></text>
    </view>
  </view>
</template>

<script>
import { STORAGE_KEYS, DEFAULT_URL, getItem, setItem, getAppVersion } from '@/utils/storage.js'
import { checkForUpdate } from '@/utils/update-checker.js'

export default {
  data() {
    return {
      urlInput: getItem(STORAGE_KEYS.LAST_URL) || DEFAULT_URL,
      currentVersion: 'v' + getAppVersion(),
      updateInfo: {
        visible: false,
        text: '',
        url: ''
      }
    }
  },
  onLoad() {
    // 检查是否有更新信息已存储
    const latestVersion = getItem(STORAGE_KEYS.LATEST_VERSION)
    const latestVersionUrl = getItem(STORAGE_KEYS.LATEST_VERSION_URL)
    if (latestVersion && latestVersionUrl) {
      this.updateInfo = {
        visible: true,
        text: `有新版本 ${latestVersion} 可用，点击下载`,
        url: latestVersionUrl
      }
    }
  },
  methods: {
    connectToServer() {
      let url = this.urlInput.trim()
      if (!url) {
        uni.showToast({ title: '请输入服务器地址', icon: 'none' })
        return
      }
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url
      }
      setItem(STORAGE_KEYS.LAST_URL, url)
      uni.navigateTo({ url: '/pages/webview/webview' })
    },
    openGithub() {
      // #ifdef APP-PLUS
      plus.runtime.openURL('https://github.com/wbc389561407/FrigateWebViewApp')
      // #endif
    },
    openUpdateUrl() {
      // #ifdef APP-PLUS
      if (this.updateInfo.url) {
        plus.runtime.openURL(this.updateInfo.url)
      }
      // #endif
    }
  }
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48rpx 32rpx;
  min-height: 100vh;
  background-color: #0F172A;
}

.title {
  font-size: 56rpx;
  font-weight: bold;
  color: #FFFFFF;
  margin-top: 80rpx;
  margin-bottom: 8rpx;
}

.version {
  font-size: 26rpx;
  color: #888888;
  margin-bottom: 80rpx;
}

.url-label {
  font-size: 32rpx;
  color: #FFFFFF;
  align-self: flex-start;
  margin-bottom: 16rpx;
}

.url-input {
  width: 100%;
  height: 80rpx;
  font-size: 32rpx;
  color: #FFFFFF;
  background-color: #1E293B;
  border-radius: 8rpx;
  padding: 0 20rpx;
  box-sizing: border-box;
}

.connect-btn {
  width: 100%;
  height: 88rpx;
  margin-top: 32rpx;
  font-size: 36rpx;
  color: #FFFFFF;
  background-color: #3B82F6;
  border-radius: 8rpx;
  border: none;
}

.bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 80rpx;
}

.update-indicator {
  font-size: 28rpx;
  color: #1976D2;
  margin-bottom: 24rpx;
}

.github-link {
  font-size: 26rpx;
  color: #666666;
  text-decoration: underline;
}
</style>
