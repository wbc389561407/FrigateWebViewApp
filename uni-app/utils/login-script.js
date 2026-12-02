/**
 * 自动登录 JS 脚本生成器
 * 从 WebViewActivity.java injectLoginScript() 移植
 * AndroidBridge 通信替换为 uni.postMessage
 */
export function buildLoginScript({ autoUser, autoPass, hasCreds }) {
  const escUser = (autoUser || '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '')
  const escPass = (autoPass || '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '')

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
  })();`
}
