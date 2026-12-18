import logo from '../assets/wah-logo.png'
import mascot from '../assets/wah-mascot.png'
import { readSession } from './storage'

const SHOW_MS = 900

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function loadingPage(name: string, logoUrl: string, mascotUrl: string): string {
  const safe = escapeHtml(name)
  return `<!doctype html><html><head><meta charset="utf-8">
<title>Opening ${safe}</title>
<style>
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{display:flex;align-items:center;justify-content:center;padding:24px;overflow:hidden;background:linear-gradient(160deg,#f6f3fb,#efe8f8 55%,#e4d8f4);color:#1d1530;font-family:system-ui,'Segoe UI',Roboto,Arial,sans-serif;text-align:center}
.aura{position:fixed;inset:-25%;pointer-events:none;background:radial-gradient(42% 38% at 16% 14%,rgba(0,153,255,.2),transparent 70%),radial-gradient(42% 42% at 86% 90%,rgba(168,100,240,.26),transparent 70%),radial-gradient(28% 28% at 84% 16%,rgba(255,120,190,.14),transparent 70%),radial-gradient(34% 30% at 10% 88%,rgba(45,212,191,.18),transparent 70%);animation:drift 12s ease-in-out infinite alternate}
.panel{position:relative;z-index:1;width:min(470px,100%)}
.panel::before{content:'';position:absolute;inset:0;border-radius:18px;box-shadow:0 0 0 1px rgba(0,153,255,.28),0 0 26px 4px rgba(0,153,255,.38),0 0 80px 18px rgba(168,100,240,.34);animation:breathe 3s ease-in-out infinite}
.card{position:relative;overflow:hidden;border-radius:18px;background:#fff;box-shadow:0 30px 60px -28px rgba(75,27,120,.55),0 0 0 1px rgba(75,27,120,.08)}
.hero{position:relative;display:flex;align-items:flex-end;justify-content:center;height:210px;overflow:hidden;background:radial-gradient(90% 120% at 100% 0%,rgba(0,153,255,.4),rgba(0,153,255,0) 55%),linear-gradient(135deg,#4b1b78,#2f0f50)}
.ecg{position:absolute;left:0;top:40%;width:100%;height:80px;pointer-events:none}
.ecg path{fill:none;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.ecg .base{stroke:rgba(255,255,255,.22);stroke-width:2}
.ecg .beam{stroke:url(#g);stroke-width:3;stroke-dasharray:.2 .8;filter:drop-shadow(0 0 5px rgba(94,234,212,.8));animation:beat 2.6s linear infinite}
.hero img{position:relative;display:block;width:300px;max-width:80%;height:auto;transform-origin:50% 100%;animation:lift 3s ease-in-out infinite}
.body{padding:22px 32px 28px}
.head{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:6px}
.badge{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(75,27,120,.12)}
.badge img{width:30px;height:30px}
h1{margin:0;font-size:22px;color:#4b1b78}
.hint{margin:0 0 16px;font-size:15px;color:#655c7a}
ul{width:fit-content;max-width:100%;margin:0 auto 16px;padding:0;list-style:none;text-align:left}
li{display:flex;align-items:center;gap:10px;margin:7px 0;font-size:14px;color:#655c7a}
li i{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#efe8f8;font-style:normal;font-size:12px;font-weight:700}
li.done{color:#1d1530}li.done i{background:#e1f6ee;color:#16783a}
li.active{color:#1d1530}li.active i{width:16px;height:16px;margin:0 2px;background:transparent;border:2px solid #0099ff;border-top-color:transparent;animation:spin .8s linear infinite}
.bar{height:5px;border-radius:5px;background:rgba(75,27,120,.12);overflow:hidden}
.bar span{display:block;width:42%;height:100%;border-radius:5px;background:linear-gradient(90deg,#0099ff,#5eead4);animation:slide 1.2s ease-in-out infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes breathe{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.015)}}
@keyframes lift{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
@keyframes slide{0%{transform:translateX(-100%)}100%{transform:translateX(240%)}}
@keyframes beat{from{stroke-dashoffset:0}to{stroke-dashoffset:-1}}
@keyframes drift{to{transform:translate(4%,3%) scale(1.08)}}
@media (prefers-reduced-motion:reduce){.aura,.panel::before,.hero img,.ecg .beam,.bar span,li.active i{animation:none}}
</style></head><body><div class="aura"></div>
<div class="panel"><div class="card">
<div class="hero"><svg class="ecg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#0099ff"/></linearGradient></defs><path class="base" d="M0 60 H130 L145 44 L160 60 H195 L205 68 L222 6 L240 108 L252 60 H290 Q315 30 340 60 H600 H730 L745 44 L760 60 H795 L805 68 L822 6 L840 108 L852 60 H890 Q915 30 940 60 H1200"/><path class="beam" pathLength="1" d="M0 60 H130 L145 44 L160 60 H195 L205 68 L222 6 L240 108 L252 60 H290 Q315 30 340 60 H600 H730 L745 44 L760 60 H795 L805 68 L822 6 L840 108 L852 60 H890 Q915 30 940 60 H1200"/></svg><img src="${mascotUrl}" alt=""></div>
<div class="body" role="status" aria-live="polite">
<div class="head"><span class="badge"><img src="${logoUrl}" alt="WAH"></span><h1>Opening ${safe}…</h1></div>
<p class="hint">Taking you there now.</p>
<ul id="steps"><li class="active"><i></i>Checking your access</li><li><i></i>Connecting to ${safe}</li><li><i></i>Opening ${safe}</li></ul>
<div class="bar"><span></span></div></div></div></div>
<script>
var items=document.querySelectorAll('#steps li'),n=0;
setInterval(function(){if(n>=items.length-1)return;items[n].className='done';items[n].firstChild.textContent='\u2713';n++;items[n].className='active'},${SHOW_MS / 3});
</script></body></html>`
}

/**
 * Opens a system in a new tab. The tab is opened right away (so the browser
 * does not block it as a popup) and shows a WAH loading page, then moves on
 * to the real address.
 */
export function openSystem(url: string, name: string): void {
  const session = readSession()
  let targetUrl = url
  if (session?.token) {
    const sep = url.includes('?') ? '&' : '?'
    targetUrl = `${url}${sep}token=${encodeURIComponent(session.token)}`
  }

  const tab = window.open('', '_blank')
  if (!tab) {
    // Popup blocked: fall back to a normal visit in this tab.
    window.location.assign(targetUrl)
    return
  }

  tab.opener = null
  const logoUrl = new URL(logo, window.location.href).href
  const mascotUrl = new URL(mascot, window.location.href).href
  tab.document.open()
  tab.document.write(loadingPage(name, logoUrl, mascotUrl))
  tab.document.close()

  window.setTimeout(() => {
    tab.location.replace(targetUrl)
  }, SHOW_MS)
}
