import { useEffect, useMemo, useRef, useState } from 'react'

const APP_NUM = '137'
const SLUG = 'word-prob-gen'
const TITLE = '文章題ジェネレータ'
const KIND = 'RANDOM'
const KEY = (k) => `LN_${APP_NUM}_${SLUG}_${k}`

function pingMeta() {
  try {
    const k = KEY('meta')
    const cur = JSON.parse(localStorage.getItem(k) || '{}')
    const now = new Date().toISOString()
    const next = {
      app: APP_NUM,
      slug: SLUG,
      title: TITLE,
      kind: KIND,
      firstUsed: cur.firstUsed || now,
      lastUsed: now,
      count: (cur.count || 0) + 1,
    }
    localStorage.setItem(k, JSON.stringify(next))
  } catch {}
}

function useLocalState(name, initial) {
  const k = KEY(name)
  const [v, setV] = useState(() => {
    try {
      const r = localStorage.getItem(k)
      return r ? JSON.parse(r) : initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(k, JSON.stringify(v)) } catch {}
  }, [k, v])
  return [v, setV]
}

function exportData() {
  const out = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(`LN_${APP_NUM}_${SLUG}_`)) {
      try { out[k] = JSON.parse(localStorage.getItem(k)) } catch { out[k] = localStorage.getItem(k) }
    }
  }
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `learn-note-${APP_NUM}-${SLUG}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #2d1b69 100%)', color: '#fff', fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif', padding: '20px 16px 80px' },
  wrap: { maxWidth: 720, margin: '0 auto' },
  h: { fontSize: 24, fontWeight: 800, margin: '8px 0 4px', letterSpacing: 0.5 },
  sub: { fontSize: 12, color: '#c4b5fd', marginBottom: 18 },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, marginBottom: 14, backdropFilter: 'blur(8px)' },
  btn: { background: 'linear-gradient(90deg,#7c3aed,#ec4899)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 14 },
  btnAlt: { background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13 },
  input: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' },
  ta: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', minHeight: 80, resize: 'vertical', boxSizing: 'border-box' },
  row: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  badge: { display: 'inline-block', padding: '2px 8px', background: 'rgba(124,58,237,0.3)', borderRadius: 6, fontSize: 11, marginRight: 6 },
  small: { fontSize: 11, color: '#a78bfa', marginTop: 4 },
}

const POOL = ["りんごを3個、みかんを5個買って合計420円。りんご1個が80円なら、みかん1個はいくら？", "AさんBさんが向かい合って歩く。距離10kmを2人合わせて時速10kmで詰める。何時間で出会う？", "原価200円の商品を3割増しで売って利益はいくら？", "5%の食塩水400gと10%の食塩水200gを混ぜると濃度は？", "毎月3000円ずつ貯金。2年でいくら？"]
function Widget() {
  const [cur, setCur] = useState(() => POOL[Math.floor(Math.random()*POOL.length)])
  const [favs, setFavs] = useLocalState('favs', [])
  return (
    <div>
      <div style={styles.card}>
        <div style={{fontSize:11, color:'#a78bfa', marginBottom:6}}>提案</div>
        <div style={{fontSize:18, fontWeight:600, lineHeight:1.6, minHeight:80}}>{cur}</div>
        <div style={{...styles.row, marginTop:10}}>
          <button style={styles.btn} onClick={()=>setCur(POOL[Math.floor(Math.random()*POOL.length)])}>別のを引く</button>
          <button style={styles.btnAlt} onClick={()=>{ if(!favs.includes(cur)) setFavs(f=>[cur,...f].slice(0,50)) }}>★ お気に入り</button>
        </div>
      </div>
      <div style={styles.card}>
        <div style={{fontSize:13, marginBottom:8}}>★ 保存済 {favs.length}件</div>
        {favs.map((x,i)=>(
          <div key={i} style={{padding:'6px 0', borderTop:i?'1px solid rgba(255,255,255,0.05)':'none', display:'flex', gap:8}}>
            <span style={{flex:1}}>{x}</span>
            <button style={styles.btnAlt} onClick={()=>setFavs(f=>f.filter((_,j)=>j!==i))}>×</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function App() {
  useEffect(() => { pingMeta() }, [])
  return (
    <div style={styles.page}>
      <div style={styles.wrap}>
        <div style={{...styles.row, justifyContent: 'space-between'}}>
          <span style={styles.badge}>app137</span>
          <span style={styles.badge}>{KIND}</span>
        </div>
        <h1 style={styles.h}>{TITLE}</h1>
        <div style={styles.sub}>学習Note 200本｜APIゼロ・永久動作｜happyhappy</div>
        <Widget />
        <div style={{...styles.card, marginTop: 24}}>
          <div style={{fontSize: 13, marginBottom: 8}}>📤 データをエクスポート（app000で集計に使えます）</div>
          <button style={styles.btnAlt} onClick={exportData}>JSONダウンロード</button>
        </div>
        <div style={styles.small}>このアプリのデータは端末内（localStorage）にのみ保存されます。</div>
      </div>
    </div>
  )
}

export default App
