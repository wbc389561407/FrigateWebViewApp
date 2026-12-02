<script>
import { checkForUpdate } from './utils/update-checker.js'

export default {
  onLaunch() {
    const savedUrl = uni.getStorageSync('last_url')
    if (savedUrl) {
      uni.redirectTo({ url: '/pages/webview/webview' })
    }
    checkForUpdate()
  },
  onShow() {},
  onHide() {}
}
</script>

<style>
page {
  background-color: #0F172A;
  color: #FFFFFF;
}
</style>
