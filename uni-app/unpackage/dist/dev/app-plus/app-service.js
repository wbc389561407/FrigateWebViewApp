if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const STORAGE_KEYS = {
    LAST_URL: "last_url",
    SAVED_USERNAME: "saved_username",
    SAVED_PASSWORD: "saved_password",
    SKIP_UPDATE: "skip_update",
    LATEST_VERSION: "latest_version",
    LATEST_VERSION_URL: "latest_version_url"
  };
  const DEFAULT_URL = "https://192.168.5.18:8971/";
  function getItem(key) {
    return uni.getStorageSync(key);
  }
  function setItem(key, value) {
    uni.setStorageSync(key, value);
  }
  function removeItem(key) {
    uni.removeStorageSync(key);
  }
  function getAppVersion() {
    return plus.runtime.version || "1.0";
  }
  const GITHUB_API_LATEST = "https://api.github.com/repos/wbc389561407/FrigateWebViewApp/releases/latest";
  let alreadyChecked = false;
  function checkForUpdate() {
    if (alreadyChecked)
      return;
    alreadyChecked = true;
    uni.request({
      url: GITHUB_API_LATEST,
      method: "GET",
      header: { "Accept": "application/vnd.github.v3+json" },
      timeout: 1e4,
      success: (res) => {
        if (res.statusCode !== 200)
          return;
        const data = res.data;
        if (!data)
          return;
        const latestTag = data.tag_name;
        if (!latestTag)
          return;
        let downloadUrl = data.html_url;
        if (data.assets && data.assets.length > 0) {
          downloadUrl = data.assets[0].browser_download_url;
        }
        setItem(STORAGE_KEYS.LATEST_VERSION, latestTag);
        setItem(STORAGE_KEYS.LATEST_VERSION_URL, downloadUrl);
        const currentVersion = "v" + getAppVersion();
        if (!isNewerVersion(latestTag, currentVersion))
          return;
        const skipUpdate = getItem(STORAGE_KEYS.SKIP_UPDATE);
        if (!skipUpdate) {
          showUpdateDialog(latestTag, currentVersion, downloadUrl);
        }
      },
      fail: () => {
      }
    });
  }
  function showUpdateDialog(latestVersion, currentVersion, downloadUrl) {
    uni.showModal({
      title: "发现新版本",
      content: `发现新版本 ${latestVersion}
当前版本 ${currentVersion}

是否前往下载？`,
      confirmText: "去下载",
      cancelText: "稍后",
      success: (res) => {
        if (res.confirm) {
          plus.runtime.openURL(downloadUrl);
        }
      }
    });
  }
  function isNewerVersion(latest, current) {
    try {
      const latestParts = latest.replace("v", "").split(".");
      const currentParts = current.replace("v", "").split(".");
      const len = Math.max(latestParts.length, currentParts.length);
      for (let i = 0; i < len; i++) {
        const l = i < latestParts.length ? parseInt(latestParts[i]) : 0;
        const c = i < currentParts.length ? parseInt(currentParts[i]) : 0;
        if (l > c)
          return true;
        if (l < c)
          return false;
      }
    } catch (e) {
      return false;
    }
    return false;
  }
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$2 = {
    data() {
      return {
        urlInput: getItem(STORAGE_KEYS.LAST_URL) || DEFAULT_URL,
        currentVersion: "v" + getAppVersion(),
        updateInfo: {
          visible: false,
          text: "",
          url: ""
        }
      };
    },
    onLoad() {
      const latestVersion = getItem(STORAGE_KEYS.LATEST_VERSION);
      const latestVersionUrl = getItem(STORAGE_KEYS.LATEST_VERSION_URL);
      if (latestVersion && latestVersionUrl) {
        this.updateInfo = {
          visible: true,
          text: `有新版本 ${latestVersion} 可用，点击下载`,
          url: latestVersionUrl
        };
      }
    },
    methods: {
      connectToServer() {
        let url = this.urlInput.trim();
        if (!url) {
          uni.showToast({ title: "请输入服务器地址", icon: "none" });
          return;
        }
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
          url = "https://" + url;
        }
        setItem(STORAGE_KEYS.LAST_URL, url);
        uni.navigateTo({ url: "/pages/webview/webview" });
      },
      openGithub() {
        plus.runtime.openURL("https://github.com/wbc389561407/FrigateWebViewApp");
      },
      openUpdateUrl() {
        if (this.updateInfo.url) {
          plus.runtime.openURL(this.updateInfo.url);
        }
      }
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("text", { class: "title" }, "Frigate"),
      vue.createElementVNode(
        "text",
        { class: "version" },
        "当前版本: " + vue.toDisplayString($data.currentVersion),
        1
        /* TEXT */
      ),
      vue.createElementVNode("text", { class: "url-label" }, "请输入服务器地址："),
      vue.withDirectives(vue.createElementVNode(
        "input",
        {
          class: "url-input",
          type: "text",
          "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $data.urlInput = $event),
          placeholder: "https://192.168.x.x:8971",
          "adjust-position": true
        },
        null,
        512
        /* NEED_PATCH */
      ), [
        [vue.vModelText, $data.urlInput]
      ]),
      vue.createElementVNode("button", {
        class: "connect-btn",
        onClick: _cache[1] || (_cache[1] = (...args) => $options.connectToServer && $options.connectToServer(...args))
      }, "连接"),
      vue.createElementVNode("view", { class: "bottom" }, [
        $data.updateInfo.visible ? (vue.openBlock(), vue.createElementBlock(
          "text",
          {
            key: 0,
            class: "update-indicator",
            onClick: _cache[2] || (_cache[2] = (...args) => $options.openUpdateUrl && $options.openUpdateUrl(...args))
          },
          vue.toDisplayString($data.updateInfo.text),
          1
          /* TEXT */
        )) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("text", {
          class: "github-link",
          onClick: _cache[3] || (_cache[3] = (...args) => $options.openGithub && $options.openGithub(...args))
        }, "GitHub 求个 Star ->")
      ])
    ]);
  }
  const PagesIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__scopeId", "data-v-1cf27b2a"], ["__file", "C:/Users/wbc/Desktop/frigateGUI/FrigateWebViewApp/uni-app/pages/index/index.vue"]]);
  function buildLoginScript({ autoUser, autoPass, hasCreds }) {
    const escUser = (autoUser || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n").replace(/\r/g, "");
    const escPass = (autoPass || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n").replace(/\r/g, "");
    return `(function(){
    if(window.__sw_polling) return;
    window.__sw_polling=true;

    var AUTO_USER='${escUser}';
    var AUTO_PASS='${escPass}';
    var HAS_CREDS=${hasCreds};
    var autoLoginDone=false;
    var btnInjected=false;
    var attempts=0;
    var maxAttempts=60;

    function findPass(){
      return document.querySelector('input[type="password"]');
    }

    function findUser(pi){
      var inputs=document.querySelectorAll('input');
      for(var i=0;i<inputs.length;i++){
        var inp=inputs[i];if(inp===pi) continue;
        var t=(inp.type||'').toLowerCase();
        var n=(inp.name||'').toLowerCase();
        var id=(inp.id||'').toLowerCase();
        var ph=(inp.placeholder||'').toLowerCase();
        if(t==='text'||t==='email'||t===''||t==='tel'){
          if(n.indexOf('user')>=0||n.indexOf('name')>=0||n.indexOf('account')>=0||n.indexOf('email')>=0||n.indexOf('login')>=0||
             id.indexOf('user')>=0||id.indexOf('name')>=0||id.indexOf('account')>=0||id.indexOf('email')>=0||id.indexOf('login')>=0||
             ph.indexOf('user')>=0||ph.indexOf('账号')>=0||ph.indexOf('用户')>=0||ph.indexOf('account')>=0||ph.indexOf('邮箱')>=0||ph.indexOf('用户名')>=0){
            return inp;
          }
        }
      }
      for(var i=0;i<inputs.length;i++){
        if(inputs[i]===pi) break;
        var t=(inputs[i].type||'').toLowerCase();
        if(t==='text'||t==='email'||t==='tel'||t==='') return inputs[i];
      }
      return null;
    }

    function findSb(pi){
      var form=pi.closest?pi.closest('form'):null;
      if(form){
        var b=form.querySelector('button[type="submit"],input[type="submit"],button:not([type])');
        if(b) return b;
      }
      var sels='button,input[type="submit"],[role="button"],.login-btn,#login-btn,.submit-btn,.btn,a[href*="login"]';
      var btns=document.querySelectorAll(sels);
      for(var i=0;i<btns.length;i++){
        var txt=(btns[i].textContent||btns[i].value||'').toLowerCase();
        if(txt.indexOf('login')>=0||txt.indexOf('登录')>=0||txt.indexOf('sign')>=0||txt.indexOf('提交')>=0||txt.indexOf('确定')>=0||txt.indexOf('submit')>=0) return btns[i];
      }
      return btns.length>0?btns[0]:null;
    }

    function setVal(el,val){
      if(!el) return;
      var s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');
      if(s&&s.set){s.set.call(el,val);}else{el.value=val;}
      el.dispatchEvent(new Event('input',{bubbles:true}));
      el.dispatchEvent(new Event('change',{bubbles:true}));
    }

    function capture(pi){
      var u=findUser(pi);
      if(u&&pi&&u.value&&pi.value){
        uni.postMessage({
          data: {
            action: 'saveCredentials',
            username: u.value,
            password: pi.value
          }
        });
      }
    }

    function injectBtn(pi){
      if(document.getElementById('__sw_btn__')) return;
      var sb=findSb(pi);
      var form=pi.closest?pi.closest('form'):null;
      var container=form;
      if(!container){
        var p=pi.parentNode;
        for(var i=0;i<4&&p;i++){
          if(p.offsetHeight>80&&p.offsetWidth>100){container=p;break;}
          p=p.parentNode;
        }
        if(!container) container=pi.parentNode;
      }
      var btn=document.createElement('button');
      btn.id='__sw_btn__';
      btn.type='button';
      btn.textContent='切换服务器';
      var r='6px',fs='14px',pd='10px 16px';
      if(sb){
        var cs=window.getComputedStyle(sb);
        r=cs.borderRadius||r;
        fs=cs.fontSize||fs;
        pd=cs.padding||pd;
      }
      btn.style.cssText=
        'display:block !important;'
        +'width:100% !important;'
        +'margin-top:12px !important;'
        +'padding:'+pd+' !important;'
        +'border:1px solid #888 !important;'
        +'border-radius:'+r+' !important;'
        +'background:transparent !important;'
        +'color:#666 !important;'
        +'font-size:'+fs+' !important;'
        +'font-family:inherit !important;'
        +'cursor:pointer !important;'
        +'-webkit-appearance:none !important;'
        +'box-sizing:border-box !important;'
        +'visibility:visible !important;'
        +'opacity:1 !important;'
        +'position:relative !important;'
        +'text-align:center !important;';
      container.appendChild(btn);
      btn.addEventListener('click',function(e){
        e.preventDefault();e.stopPropagation();
        uni.postMessage({
          data: {
            action: 'switchServer'
          }
        });
      });
      btnInjected=true;
    }

    function poll(){
      attempts++;
      var pi=findPass();
      if(!pi){
        if(attempts>=maxAttempts){clearInterval(pid);window.__sw_polling=false;}
        return;
      }
      if(!btnInjected){injectBtn(pi);}
      if(HAS_CREDS&&!autoLoginDone){
        autoLoginDone=true;
        var u=findUser(pi);
        if(u){setVal(u,AUTO_USER);}
        setVal(pi,AUTO_PASS);
        setTimeout(function(){
          var sb=findSb(pi);
          if(sb){sb.click();}
          else{var f=pi.closest?pi.closest('form'):null;if(f){f.submit();}}
        },800);
      }
      var form=pi.closest?pi.closest('form'):null;
      if(form&&!form.__sw_cap){form.__sw_cap=true;form.addEventListener('submit',function(){capture(pi);});}
      var sb=findSb(pi);
      if(sb&&!sb.__sw_cap){sb.__sw_cap=true;sb.addEventListener('click',function(){capture(pi);});}
      if(!pi.__sw_cap){pi.__sw_cap=true;pi.addEventListener('keydown',function(e){if(e.key==='Enter'||e.keyCode===13){capture(pi);}});}
      if(btnInjected&&(!HAS_CREDS||autoLoginDone)){
        clearInterval(pid);window.__sw_polling=false;
        if(typeof obs!=='undefined'&&obs){obs.disconnect();}
      }
      if(attempts>=maxAttempts){clearInterval(pid);window.__sw_polling=false;if(typeof obs!=='undefined'&&obs){obs.disconnect();}}
    }

    var pid=setInterval(poll,500);
    poll();

    var obs=null;
    if(typeof MutationObserver!=='undefined'){
      obs=new MutationObserver(function(){
        if(!btnInjected||(HAS_CREDS&&!autoLoginDone)){poll();}
      });
      if(document.body){obs.observe(document.body,{childList:true,subtree:true});}
      setTimeout(function(){if(obs){obs.disconnect();obs=null;}},30000);
    }
  })();`;
  }
  const _sfc_main$1 = {
    data() {
      return {
        webviewUrl: "",
        currentUrl: "",
        timeoutTimer: null,
        pageLoaded: false,
        errorDialogShown: false
      };
    },
    onLoad() {
      const url = getItem(STORAGE_KEYS.LAST_URL);
      if (!url) {
        uni.redirectTo({ url: "/pages/index/index" });
        return;
      }
      this.webviewUrl = url;
      this.currentUrl = url;
      this.startLoadTimeout();
    },
    onBackPress() {
      const currentWebview = plus.webview.currentWebview();
      const children = currentWebview.children();
      if (children && children.length > 0) {
        const wv = children[0];
        wv.canBack((e) => {
          if (e.canBack) {
            wv.back();
          } else {
            uni.navigateBack();
          }
        });
      }
      return true;
    },
    onUnload() {
      if (this.timeoutTimer) {
        clearTimeout(this.timeoutTimer);
        this.timeoutTimer = null;
      }
    },
    methods: {
      startLoadTimeout() {
        if (this.timeoutTimer)
          clearTimeout(this.timeoutTimer);
        this.timeoutTimer = setTimeout(() => {
          if (!this.pageLoaded && !this.errorDialogShown) {
            this.showErrorDialog();
          }
        }, 15e3);
      },
      showErrorDialog() {
        if (this.errorDialogShown)
          return;
        this.errorDialogShown = true;
        if (this.timeoutTimer) {
          clearTimeout(this.timeoutTimer);
          this.timeoutTimer = null;
        }
        uni.showModal({
          title: "无法连接服务器",
          content: `无法连接到 ${this.currentUrl}
请检查网络或服务器地址是否正确。`,
          confirmText: "重试",
          cancelText: "切换服务器",
          showCancel: true,
          success: (res) => {
            if (res.confirm) {
              this.errorDialogShown = false;
              this.pageLoaded = false;
              this.startLoadTimeout();
              const currentWebview = plus.webview.currentWebview();
              const children = currentWebview.children();
              if (children && children.length > 0) {
                children[0].loadURL(this.currentUrl);
              }
            } else if (res.cancel) {
              this.switchServer();
            }
          }
        });
      },
      onError(e) {
        this.showErrorDialog();
      },
      onMessage(e) {
        const data = e.detail && e.detail.data;
        if (!data || data.length === 0)
          return;
        const msg = data[data.length - 1];
        if (msg.action === "saveCredentials") {
          if (msg.username && msg.password) {
            setItem(STORAGE_KEYS.SAVED_USERNAME, msg.username);
            setItem(STORAGE_KEYS.SAVED_PASSWORD, msg.password);
          }
        } else if (msg.action === "switchServer") {
          this.switchServer();
        }
      },
      switchServer() {
        removeItem(STORAGE_KEYS.LAST_URL);
        removeItem(STORAGE_KEYS.SAVED_USERNAME);
        removeItem(STORAGE_KEYS.SAVED_PASSWORD);
        const currentWebview = plus.webview.currentWebview();
        const children = currentWebview.children();
        if (children && children.length > 0) {
          children[0].clear();
        }
        uni.showToast({ title: "已清除所有数据", icon: "none" });
        uni.redirectTo({ url: "/pages/index/index" });
      },
      injectLoginScript() {
        const savedUsername = getItem(STORAGE_KEYS.SAVED_USERNAME) || "";
        const savedPassword = getItem(STORAGE_KEYS.SAVED_PASSWORD) || "";
        const hasCredentials = !!savedUsername && !!savedPassword;
        const script = buildLoginScript({
          autoUser: savedUsername,
          autoPass: savedPassword,
          hasCreds: hasCredentials
        });
        const currentWebview = plus.webview.currentWebview();
        const children = currentWebview.children();
        if (children && children.length > 0) {
          children[0].evalJS(script);
        }
      }
    },
    // 监听 web-view 加载完成（通过 plus.webview 事件）
    onReady() {
      const currentWebview = plus.webview.currentWebview();
      const children = currentWebview.children();
      if (children && children.length > 0) {
        const wv = children[0];
        wv.addEventListener("loaded", () => {
          this.pageLoaded = true;
          if (this.timeoutTimer) {
            clearTimeout(this.timeoutTimer);
            this.timeoutTimer = null;
          }
          this.injectLoginScript();
        });
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "webview-container" }, [
      vue.createElementVNode("web-view", {
        src: $data.webviewUrl,
        onMessage: _cache[0] || (_cache[0] = (...args) => $options.onMessage && $options.onMessage(...args)),
        onError: _cache[1] || (_cache[1] = (...args) => $options.onError && $options.onError(...args))
      }, null, 40, ["src"])
    ]);
  }
  const PagesWebviewWebview = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__scopeId", "data-v-deb32cb9"], ["__file", "C:/Users/wbc/Desktop/frigateGUI/FrigateWebViewApp/uni-app/pages/webview/webview.vue"]]);
  __definePage("pages/index/index", PagesIndexIndex);
  __definePage("pages/webview/webview", PagesWebviewWebview);
  const _sfc_main = {
    onLaunch() {
      const savedUrl = uni.getStorageSync("last_url");
      if (savedUrl) {
        uni.redirectTo({ url: "/pages/webview/webview" });
      }
      checkForUpdate();
    },
    onShow() {
    },
    onHide() {
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "C:/Users/wbc/Desktop/frigateGUI/FrigateWebViewApp/uni-app/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return { app };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
