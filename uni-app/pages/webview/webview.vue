<template>
  <view class="webview-container">
    <web-view
      :src="webviewUrl"
      @message="onMessage"
      @error="onError"
    ></web-view>
  </view>
</template>

<script>
import { STORAGE_KEYS, getItem, setItem, removeItem } from '@/utils/storage.js'
import { buildLoginScript } from '@/utils/login-script.js'

export default {
  data() {
    return {
      webviewUrl: '',
      currentUrl: '',
      timeoutTimer: null,
      pageLoaded: false,
      errorDialogShown: false
    }
  },
  onLoad() {
    const url = getItem(STORAGE_KEYS.LAST_URL)
    if (!url) {
      uni.redirectTo({ url: '/pages/index/index' })
      return
    }
    this.webviewUrl = url
    this.currentUrl = url
    this.startLoadTimeout()
  },
  onBackPress() {
    // #ifdef APP-PLUS
    const currentWebview = plus.webview.currentWebview()
    const children = currentWebview.children()
    if (children && children.length > 0) {
      const wv = children[0]
      wv.canBack((e) => {
        if (e.canBack) {
          wv.back()
        } else {
          uni.navigateBack()
        }
      })
    }
    // #endif
    return true
  },
  onUnload() {
    if (this.timeoutTimer) {
      clearTimeout(this.timeoutTimer)
      this.timeoutTimer = null
    }
  },
  methods: {
    startLoadTimeout() {
      if (this.timeoutTimer) clearTimeout(this.timeoutTimer)
      this.timeoutTimer = setTimeout(() => {
        if (!this.pageLoaded && !this.errorDialogShown) {
          this.showErrorDialog()
        }
      }, 15000)
    },

    showErrorDialog() {
      if (this.errorDialogShown) return
      this.errorDialogShown = true
      if (this.timeoutTimer) {
        clearTimeout(this.timeoutTimer)
        this.timeoutTimer = null
      }
      uni.showModal({
        title: '无法连接服务器',
        content: `无法连接到 ${this.currentUrl}\n请检查网络或服务器地址是否正确。`,
        confirmText: '重试',
        cancelText: '切换服务器',
        showCancel: true,
        success: (res) => {
          if (res.confirm) {
            this.errorDialogShown = false
            this.pageLoaded = false
            this.startLoadTimeout()
            // #ifdef APP-PLUS
            const currentWebview = plus.webview.currentWebview()
            const children = currentWebview.children()
            if (children && children.length > 0) {
              children[0].loadURL(this.currentUrl)
            }
            // #endif
          } else if (res.cancel) {
            this.switchServer()
          }
        }
      })
    },

    onError(e) {
      this.showErrorDialog()
    },

    onMessage(e) {
      const data = e.detail && e.detail.data
      if (!data || data.length === 0) return
      const msg = data[data.length - 1]

      if (msg.action === 'saveCredentials') {
        if (msg.username && msg.password) {
          setItem(STORAGE_KEYS.SAVED_USERNAME, msg.username)
          setItem(STORAGE_KEYS.SAVED_PASSWORD, msg.password)
        }
      } else if (msg.action === 'switchServer') {
        this.switchServer()
      }
    },

    switchServer() {
      removeItem(STORAGE_KEYS.LAST_URL)
      removeItem(STORAGE_KEYS.SAVED_USERNAME)
      removeItem(STORAGE_KEYS.SAVED_PASSWORD)

      // #ifdef APP-PLUS
      const currentWebview = plus.webview.currentWebview()
      const children = currentWebview.children()
      if (children && children.length > 0) {
        children[0].clear()
      }
      // #endif

      uni.showToast({ title: '已清除所有数据', icon: 'none' })
      uni.redirectTo({ url: '/pages/index/index' })
    },

    injectLoginScript() {
      const savedUsername = getItem(STORAGE_KEYS.SAVED_USERNAME) || ''
      const savedPassword = getItem(STORAGE_KEYS.SAVED_PASSWORD) || ''
      const hasCredentials = !!savedUsername && !!savedPassword

      const script = buildLoginScript({
        autoUser: savedUsername,
        autoPass: savedPassword,
        hasCreds: hasCredentials
      })

      // #ifdef APP-PLUS
      const currentWebview = plus.webview.currentWebview()
      const children = currentWebview.children()
      if (children && children.length > 0) {
        children[0].evalJS(script)
      }
      // #endif
    }
  },
  // 监听 web-view 加载完成（通过 plus.webview 事件）
  onReady() {
    // #ifdef APP-PLUS
    const currentWebview = plus.webview.currentWebview()
    const children = currentWebview.children()
    if (children && children.length > 0) {
      const wv = children[0]
      wv.addEventListener('loaded', () => {
        this.pageLoaded = true
        if (this.timeoutTimer) {
          clearTimeout(this.timeoutTimer)
          this.timeoutTimer = null
        }
        this.injectLoginScript()
      })
    }
    // #endif
  }
}
</script>

<style scoped>
.webview-container {
  width: 100%;
  height: 100vh;
  background-color: #000000;
}
</style>
