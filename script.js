//金沢用水ジオゲッサー
//画面の切り替え, 得点の計算, 地図と写真の操作をまとめたファイル.
//問題の中身は data/questions.js, 音は sound.js にある.

//---- 設定 ----
const SHOKI_ZOOM_JOUGEN = 11;   //最初の地図の倍率の上限. 地図が小さい時は全問が入るまで引く
const ENSHUTSU_SEN = 650;       //結果で線が伸びる時間（ミリ秒）
const ENSHUTSU_KAZU = 700;      //点数を数え上げる時間（ミリ秒）
const SHASHIN_SAIDAI = 4;       //写真をどこまで拡大できるか（倍）
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_SHUTTEN = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

//---- 状態 ----
const joutai = {
  bangou: 0,           //今が何問目か（0から数える）
  kiroku: [],          //答えた問題の結果. 1問ごとに1つ
  pin: null,           //今の問題で置いたピンの位置
  tsukattaHint: [],    //今の問題で開いたヒントの key
  genten: 0,           //今の問題でヒントによって引かれる点数
  pinKaisuu: 0,        //今の問題でピンを置いた回数（予備測定の操作回数に使える）
  hajimari: 0,         //今の問題を出した時刻
  kotaeta: false,      //決定を押したか. 二度押しを防ぐ
  mode: "chizu"        //"chizu"＝地図で当てる, "gps"＝現地で探す
};

let chizu = null;          //出題画面の地図
let pinMarker = null;      //出題画面に置いたピン
let kekkaChizu = null;     //結果画面の地図
let kekkaSou = null;       //結果画面の地図に載せたピンと線
let saishuChizu = null;    //最終結果画面の地図
let saishuSou = null;
let enshutsuNo = 0;        //演出の番号. 次へ進んだら古い演出を止める為

//---- 小さな道具 ----
function toru(id) {
  return document.getElementById(id);
}

//動きを減らす設定になっているか
function ugokiWoHerasu() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

//スマホの並び（地図とヒントが下から出る）かどうか. 境目は style.css と同じ
function sumahoKa() {
  return window.matchMedia("(max-width: 899px)").matches;
}

//読み上げソフトに伝える. 同じ文でも読ませる為に一度空にする
function oshirase(bun) {
  const el = toru("oshirase");
  el.textContent = "";
  window.setTimeout(function () { el.textContent = bun; }, 50);
}

function goukeiWoMotomeru() {
  let goukei = 0;
  for (const k of joutai.kiroku) {
    goukei = goukei + k.tokuten;
  }
  return goukei;
}

//1000m未満はm, それより遠ければkmで書く
function kyoriWoKaku(m) {
  if (m < 1000) {
    return Math.round(m) + "m";
  }
  return parseFloat((m / 1000).toFixed(2)) + "km";   //1.00km ではなく 1km と書く
}

//---- 画面の切り替え ----
//.active が付いている section だけが表示される
function gamenWoHyouji(id) {
  for (const el of document.querySelectorAll(".gamen")) {
    el.classList.remove("active");
  }
  toru(id).classList.add("active");
  document.body.dataset.gamen = id;
  toru("shinkou").hidden = (id === "gamen-top" || joutai.mode === "gps");
  window.scrollTo(0, 0);
}

//画面の見出しにフォーカスを移す. 読み上げソフトが新しい画面の頭から読む
function midashiNiIdou(id) {
  const midashi = toru(id).querySelector("[data-midashi]");
  if (midashi !== null) {
    midashi.focus({ preventScroll: true });
  }
}

//---- 距離を求める（ハヴァサインの公式） ----
//2地点の緯度経度から, 地球の表面に沿った距離をメートルで返す
function kyoriWoMotomeru(lat1, lng1, lat2, lng2) {
  const R = 6371000;                       //地球の半径（m）
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
          + Math.cos(lat1 * rad) * Math.cos(lat2 * rad)
          * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

//---- 点数を求める ----
//ぴったりで1000点. 離れるほど急に下がる.
//1000 で割っている部分が「何メートルずれたら何点」の調整つまみ.
function tokutenWoMotomeru(kyori) {
  return Math.round(1000 * Math.exp(-kyori / 1000));
}

//点数から近い/まずまず/遠いを決める. 境目は sound.js の seKekka と同じ
//記号（◎○△）も付けて, 色だけに頼らずに分かるようにする
function hyoukaWoKimeru(tokuten) {
  if (tokuten >= 500) {
    return { key: "chikai", kigou: "◎", label: "近い" };
  }
  if (tokuten >= 150) {
    return { key: "mazumazu", kigou: "○", label: "まずまず" };
  }
  return { key: "tooi", kigou: "△", label: "遠い" };
}

//---- 地図の印 ----
//自分のピン（藍の丸いピン）と正解（臙脂の旗）. 色だけでなく形でも分ける
function pinNoE(bangou) {
  const naka = bangou
    ? '<text x="14" y="17.5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="sans-serif">' + bangou + "</text>"
    : '<circle cx="14" cy="13" r="4.5" fill="#e8c65a"/>';
  return L.divIcon({
    className: "maaku",
    html: '<svg width="28" height="40" viewBox="0 0 28 40" aria-hidden="true">'
        + '<path d="M14 39S2 23.5 2 13.5a12 12 0 0 1 24 0C26 23.5 14 39 14 39z" fill="#14283f" stroke="#fff" stroke-width="2"/>'
        + naka + "</svg>",
    iconSize: [28, 40],
    iconAnchor: [14, 39]
  });
}

function hataNoE(bangou) {
  const naka = bangou
    ? '<text x="13" y="14.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" font-family="sans-serif">' + bangou + "</text>"
    : "";
  return L.divIcon({
    className: "maaku",
    html: '<svg width="28" height="40" viewBox="0 0 28 40" aria-hidden="true">'
        + '<path d="M5 39V3" stroke="#14283f" stroke-width="2.5"/>'
        + '<path d="M5 4h21l-5 7 5 7H5z" fill="#8e2433" stroke="#fff" stroke-width="1.5"/>'
        + naka + "</svg>",
    iconSize: [28, 40],
    iconAnchor: [5, 39]
  });
}

//---- 地図の用意 ----
//地図を作る処理は3画面で同じなので1つにまとめる
function chizuWoTsukuru(id) {
  const m = L.map(id);
  L.tileLayer(TILE_URL, { maxZoom: 18, attribution: TILE_SHUTTEN }).addTo(m);
  return m;
}

//出題画面の地図. 小窓が大きくなったり小さくなったりするので, 大きさが変わる度に地図に知らせる
function chizuWoYoui() {
  if (chizu === null) {
    chizu = chizuWoTsukuru("map");
    chizu.on("click", function (e) {
      if (joutai.mode === "gps") {
        if (gps.test) {
          gpsIchiWoUkeru({ coords: { latitude: e.latlng.lat, longitude: e.latlng.lng, accuracy: 5 } });
        }
        return;
      }
      pinWoTateru(e.latlng);
    });
    //キーボードでは, 矢印で地図を動かして Enter で真ん中にピンを立てる
    chizu.getContainer().addEventListener("keydown", function (e) {
      if (e.target !== chizu.getContainer()) {
        return;                      //拡大縮小ボタンの上では何もしない
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (joutai.mode === "gps") {
          if (gps.test) {
            const c = chizu.getCenter();
            gpsIchiWoUkeru({ coords: { latitude: c.lat, longitude: c.lng, accuracy: 5 } });
          }
          return;
        }
        pinWoTateru(chizu.getCenter());
      }
    });
    if (window.ResizeObserver) {
      const kansi = new ResizeObserver(function () { chizu.invalidateSize({ animate: false }); });
      kansi.observe(chizu.getContainer());
    }
  }
  chizu.invalidateSize();
}

//最初の表示は全問の正解が入る範囲にする.
//正解の範囲の真ん中を中心にするので, 問題を足しても初期表示を直さなくてよい
function shokiHyoujiNiModosu() {
  const han = L.latLngBounds(QUESTIONS.map(function (m) { return [m.lat, m.lng]; }));
  const zoom = Math.min(SHOKI_ZOOM_JOUGEN, chizu.getBoundsZoom(han.pad(0.2)));
  chizu.setView(han.getCenter(), zoom, { animate: false });
}

//---- 写真を見回す ----
//ドラッグで動かし, ホイール・ピンチ・ボタンで拡大する. ダブルクリックで2.5倍と元の大きさを切り替える
const mikata = { bai: 1, x: 0, y: 0 };   //倍率と, 真ん中からのずれ（px）
const yubi = new Map();                   //画面に触れている指（ポインタ）
let pinchMae = null;                      //ピンチを始めた時の指の間隔と倍率

function shashinWoUtsusu() {
  toru("photo").style.transform =
    "translate(" + mikata.x + "px, " + mikata.y + "px) scale(" + mikata.bai + ")";
}

//写真が画面の外に逃げないように, ずらせる量を抑える
function zureWoOsaeru() {
  const butai = toru("shashin-butai");
  const img = toru("photo");
  const W = butai.clientWidth;
  const H = butai.clientHeight;
  const nw = img.naturalWidth || 670;
  const nh = img.naturalHeight || 445;
  const kihon = Math.min(W / nw, H / nh);          //画面に収めた時の倍率
  const haba = nw * kihon * mikata.bai;
  const takasa = nh * kihon * mikata.bai;
  const maxX = Math.max(0, (haba - W) / 2);
  const maxY = Math.max(0, (takasa - H) / 2);
  mikata.x = Math.min(maxX, Math.max(-maxX, mikata.x));
  mikata.y = Math.min(maxY, Math.max(-maxY, mikata.y));
}

//(px, py) は舞台の真ん中から見た位置. そこを動かさずに倍率を変える
function baiWoKaeru(atarashii, px, py) {
  const bai = Math.min(SHASHIN_SAIDAI, Math.max(1, atarashii));
  mikata.x = px - (px - mikata.x) * (bai / mikata.bai);
  mikata.y = py - (py - mikata.y) * (bai / mikata.bai);
  mikata.bai = bai;
  zureWoOsaeru();
  shashinWoUtsusu();
}

function shashinWoModosu() {
  mikata.bai = 1;
  mikata.x = 0;
  mikata.y = 0;
  shashinWoUtsusu();
}

//舞台の真ん中を原点にした指の位置
function butaiNoIchi(e) {
  const r = toru("shashin-butai").getBoundingClientRect();
  return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
}

function shashinNoSousaWoTsukeru() {
  const butai = toru("shashin-butai");

  butai.addEventListener("pointerdown", function (e) {
    butai.setPointerCapture(e.pointerId);
    yubi.set(e.pointerId, butaiNoIchi(e));
    butai.classList.add("tsukande");
    if (yubi.size === 2) {
      const [a, b] = Array.from(yubi.values());
      pinchMae = { kyori: Math.hypot(a.x - b.x, a.y - b.y), bai: mikata.bai };
    }
  });

  butai.addEventListener("pointermove", function (e) {
    if (!yubi.has(e.pointerId)) {
      return;
    }
    const mae = yubi.get(e.pointerId);
    const ima = butaiNoIchi(e);
    yubi.set(e.pointerId, ima);
    if (yubi.size === 1) {
      //1本指（マウス）は写真を動かす
      mikata.x = mikata.x + (ima.x - mae.x);
      mikata.y = mikata.y + (ima.y - mae.y);
      zureWoOsaeru();
      shashinWoUtsusu();
    } else if (yubi.size === 2 && pinchMae !== null) {
      //2本指は拡大縮小
      const [a, b] = Array.from(yubi.values());
      const kyori = Math.hypot(a.x - b.x, a.y - b.y);
      baiWoKaeru(pinchMae.bai * kyori / pinchMae.kyori, (a.x + b.x) / 2, (a.y + b.y) / 2);
    }
  });

  function hanasu(e) {
    yubi.delete(e.pointerId);
    if (yubi.size < 2) {
      pinchMae = null;
    }
    if (yubi.size === 0) {
      butai.classList.remove("tsukande");
    }
  }
  butai.addEventListener("pointerup", hanasu);
  butai.addEventListener("pointercancel", hanasu);

  butai.addEventListener("wheel", function (e) {
    e.preventDefault();
    const p = butaiNoIchi(e);
    baiWoKaeru(mikata.bai * Math.exp(-e.deltaY * 0.0015), p.x, p.y);
  }, { passive: false });

  butai.addEventListener("dblclick", function (e) {
    const p = butaiNoIchi(e);
    baiWoKaeru(mikata.bai > 1.2 ? 1 : 2.5, p.x, p.y);
  });

  toru("btn-zoom-in").addEventListener("click", function () { baiWoKaeru(mikata.bai * 1.5, 0, 0); });
  toru("btn-zoom-out").addEventListener("click", function () { baiWoKaeru(mikata.bai / 1.5, 0, 0); });
  toru("btn-zoom-modosu").addEventListener("click", shashinWoModosu);
  //画面を分けた時など, 写真の枠の大きさが変わったらはみ出しを直す
  function waku() {
    zureWoOsaeru();
    shashinWoUtsusu();
  }
  if (window.ResizeObserver) {
    new ResizeObserver(waku).observe(butai);
  } else {
    window.addEventListener("resize", waku);
  }
}

//---- 地図とヒントの札（スマホでは下から出る） ----
function fudaWoHiraku(fudaId, botanId) {
  toru(fudaId).classList.add("hiraita");
  toru(botanId).setAttribute("aria-expanded", "true");
}

function fudaWoTojiru(fudaId, botanId, modosu) {
  const fuda = toru(fudaId);
  const ita = fuda.classList.contains("hiraita");
  fuda.classList.remove("hiraita");
  toru(botanId).setAttribute("aria-expanded", "false");
  //閉じたらフォーカスを開いたボタンに戻す（札の中にいた時だけ）
  if (ita && modosu && fuda.contains(document.activeElement)) {
    toru(botanId).focus();
  }
}

//スマホで地図を開く時は画面を上下（横向きなら左右）に分けて, 写真を見ながらピンを立てられるようにする
function chizuWoHiraku() {
  fudaWoHiraku("chizu-panel", "btn-chizu");
  toru("gamen-game").classList.add("chizu-hiraita");
  chizu.invalidateSize();
  chizu.getContainer().focus({ preventScroll: true });
}

function chizuWoTojiru(modosu) {
  fudaWoTojiru("chizu-panel", "btn-chizu", modosu);
  toru("gamen-game").classList.remove("chizu-hiraita");
}

//地図を大きくしたい時は写真の枠を狭める
function chizuNoOokisaWoKirikae() {
  const b = toru("btn-chizu-ookisa");
  const ookii = !toru("gamen-game").classList.contains("chizu-ookii");
  toru("gamen-game").classList.toggle("chizu-ookii", ookii);
  b.setAttribute("aria-pressed", ookii ? "true" : "false");
  b.textContent = ookii ? "写真を大きく" : "地図を大きく";
}

function hintWoKirikae() {
  if (toru("hint-panel").classList.contains("hiraita")) {
    fudaWoTojiru("hint-panel", "btn-hint", true);
  } else {
    fudaWoHiraku("hint-panel", "btn-hint");
    if (sumahoKa()) {
      toru("btn-hint-tojiru").focus();
    }
  }
}

//---- トップ画面の表 ----
//questions.js の値から作るので, 減点や式を変えても表がずれない
function shikumiWoHyouji() {
  const n = QUESTIONS.length;
  for (const el of document.querySelectorAll(".mondai-suu")) {
    el.textContent = n;
  }
  toru("manten-moji").textContent = n * 1000;

  const kyoriTbody = toru("hyou-kyori");
  for (const m of [0, 500, 1000, 2000, 3000]) {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = (m === 0) ? "ぴったり" : kyoriWoKaku(m);
    const td = document.createElement("td");
    td.textContent = tokutenWoMotomeru(m) + "点";
    tr.append(th, td);
    kyoriTbody.appendChild(tr);
  }

  //どの問題にも用意されていないヒントは表に出さない
  const hintTbody = toru("hyou-hint");
  for (const shurui of HINT_TYPES) {
    const aru = QUESTIONS.some(function (m) { return hintGaAruka(m, shurui.key); });
    if (!aru) {
      continue;
    }
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = shurui.label;
    const td = document.createElement("td");
    td.className = "genten";
    td.textContent = "−" + shurui.cost + "点";
    tr.append(th, td);
    hintTbody.appendChild(tr);
  }
}

//---- 進み具合 ----
//上の帯の水門と, 問題番号・合計点の札
function shinkouWoHyouji() {
  const n = QUESTIONS.length;
  const ol = toru("suiro");
  ol.replaceChildren();
  for (let i = 0; i < n; i++) {
    const li = document.createElement("li");
    const k = joutai.kiroku[i];
    let setsumei = "";
    if (k) {
      const h = hyoukaWoKimeru(k.tokuten);
      li.className = "sumi " + h.key;
      setsumei = "第" + (i + 1) + "問 " + k.tokuten + "点 " + h.label;
    } else if (i === joutai.bangou) {
      li.className = "ima";
      setsumei = "第" + (i + 1) + "問 出題中";
    } else {
      setsumei = "第" + (i + 1) + "問 まだ";
    }
    if (i === joutai.bangou) {
      li.setAttribute("aria-current", "step");
    }
    li.title = setsumei;
    const yomi = document.createElement("span");
    yomi.className = "sr-only";
    yomi.textContent = setsumei;
    li.appendChild(yomi);
    ol.appendChild(li);
  }
  toru("shinkou-bangou").textContent = Math.min(joutai.bangou + 1, n) + "/" + n;
  toru("goukei").textContent = goukeiWoMotomeru();
}

//---- ヒント ----
//使った分だけ得点が引かれる. どれを何点にするかは questions.js の HINT_TYPES.

//その問題でそのヒントが用意されているかどうか.
//追加写真は配列なので, 空なら無しとみなす
function hintGaAruka(mondai, key) {
  const h = mondai.hints;
  if (!h) {
    return false;
  }
  if (key === "extra") {
    return Array.isArray(h.extra) && h.extra.length > 0;
  }
  return typeof h[key] === "string" && h[key] !== "";
}

//ヒントのボタンを並べる. 問題を出す時に1回だけ作る
function hintBotanWoTsukuru() {
  const mondai = QUESTIONS[joutai.bangou];
  const waku = toru("hint-buttons");
  waku.replaceChildren();
  for (const shurui of HINT_TYPES) {
    if (!hintGaAruka(mondai, shurui.key)) {
      continue;
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-hint";
    b.dataset.key = shurui.key;
    const namae = document.createElement("span");
    namae.textContent = shurui.label;
    const nedan = document.createElement("span");
    nedan.className = "hint-nedan";
    b.append(namae, nedan);
    b.addEventListener("click", function () { hintWoTsukau(shurui.key); });
    waku.appendChild(b);
  }
  hintJoutaiWoHyouji();
}

//ボタンの使用済みと減点の合計を書き直す.
//押した後もフォーカスが外れないよう, disabled ではなく aria-disabled にしている
function hintJoutaiWoHyouji() {
  for (const b of toru("hint-buttons").querySelectorAll(".btn-hint")) {
    const shurui = HINT_TYPES.find(function (s) { return s.key === b.dataset.key; });
    const sumi = joutai.tsukattaHint.includes(shurui.key);
    b.setAttribute("aria-disabled", sumi ? "true" : "false");
    b.querySelector(".hint-nedan").textContent = sumi ? "使用済み" : "−" + shurui.cost + "点";
  }
  toru("hint-penalty").textContent = (joutai.genten === 0) ? "" : "−" + joutai.genten;
  toru("jougen").textContent = Math.max(0, 1000 - joutai.genten);
}

//ヒントを開く
function hintWoTsukau(key) {
  if (joutai.kotaeta || joutai.tsukattaHint.includes(key)) {
    return;
  }
  const mondai = QUESTIONS[joutai.bangou];
  const shurui = HINT_TYPES.find(function (s) { return s.key === key; });

  joutai.tsukattaHint.push(key);
  joutai.genten = joutai.genten + shurui.cost;

  if (key === "extra") {
    //追加写真はまとめて並べる
    const waku = toru("hint-photos");
    mondai.hints.extra.forEach(function (path, i) {
      const img = document.createElement("img");
      img.src = path;
      img.alt = "周辺の写真 " + (i + 1);
      waku.appendChild(img);
    });
    oshirase("周辺の追加写真を開きました");
  } else {
    const li = document.createElement("li");
    const midashi = document.createElement("span");
    midashi.className = "hint-label";
    midashi.textContent = shurui.label;
    li.appendChild(midashi);
    li.appendChild(document.createTextNode(mondai.hints[key]));
    //エリアのヒントは地図もその範囲に寄せる.
    //正解そのものではなく, 少しずらした地区の中心に寄せている
    if (key === "area" && mondai.hints.areaView) {
      chizu.setView([mondai.hints.areaView.lat, mondai.hints.areaView.lng], HINT_ZOOM,
        { animate: !ugokiWoHerasu() });
      const chuu = document.createElement("span");
      chuu.className = "hint-chuu";
      chuu.textContent = "地図をこのあたりに寄せました";
      li.appendChild(chuu);
    }
    toru("hint-list").appendChild(li);
    li.scrollIntoView({ block: "nearest" });
  }

  seHint();
  hintJoutaiWoHyouji();
}

//---- ゲーム開始 ----
function gameWoHajimeru() {
  audioWoYoui();
  gpsWoTomeru();
  modeWoKaeru("chizu");
  enshutsuNo = enshutsuNo + 1;
  joutai.bangou = 0;
  joutai.kiroku = [];
  //写真を先に読んでおく. 次の問題に進んだ時に待たせない為
  for (const m of QUESTIONS) {
    const img = new Image();
    img.src = m.photo;
  }
  gamenWoHyouji("gamen-game");
  chizuWoYoui();
  mondaiWoHyouji();
}

//---- 問題を表示 ----
function mondaiWoHyouji() {
  const mondai = QUESTIONS[joutai.bangou];
  const bangouMoji = "第" + (joutai.bangou + 1) + "問";

  const toi = (joutai.mode === "gps") ? "この用水を探そう" : "この用水はどこ?";
  toru("game-midashi").textContent = bangouMoji + " " + toi;
  toru("round-toi").textContent = toi;

  //写真. 周りは同じ写真をぼかして埋める. ファイルが無ければ文字だけ出す
  const shashin = toru("photo");
  const nashi = toru("photo-missing");
  const credit = toru("game-credit");
  shashin.hidden = false;
  nashi.hidden = true;
  credit.hidden = false;
  credit.textContent = shuttenWoKaku(mondai);
  shashin.onerror = function () {
    shashin.hidden = true;
    nashi.hidden = false;
    credit.hidden = true;            //写真が無い時は出典も出さない
    console.warn("写真が見つかりません: " + mondai.photo);
  };
  shashin.src = mondai.photo;
  shashin.alt = bangouMoji + "の写真";
  toru("shashin-bokashi").style.backgroundImage = 'url("' + mondai.photo + '")';
  shashinWoModosu();

  //ピンと決定ボタンを初期状態に戻す
  joutai.pin = null;
  joutai.pinKaisuu = 0;
  joutai.kotaeta = false;
  if (pinMarker !== null) {
    chizu.removeLayer(pinMarker);
    pinMarker = null;
  }
  const kettei = toru("btn-decide");
  kettei.disabled = true;
  kettei.textContent = "ピンを立ててください";
  toru("btn-chizu-moji").textContent = "地図を開く";
  chizuWoTojiru(false);
  fudaWoTojiru("hint-panel", "btn-hint", false);
  shokiHyoujiNiModosu();

  //ヒントを問題ごとに初期化する
  joutai.tsukattaHint = [];
  joutai.genten = 0;
  toru("hint-list").replaceChildren();
  toru("hint-photos").replaceChildren();
  hintBotanWoTsukuru();

  shinkouWoHyouji();
  roundFudaWoDasu(bangouMoji);
  joutai.hajimari = performance.now();
  midashiNiIdou("gamen-game");
}

//問題の始まりに「第1問」の札を一瞬だけ出す
function roundFudaWoDasu(moji) {
  const fuda = toru("round-fuda");
  toru("round-bangou").textContent = moji;
  fuda.classList.remove("miseru");
  if (ugokiWoHerasu()) {
    return;
  }
  void fuda.offsetWidth;         //アニメーションを最初からやり直させる
  fuda.classList.add("miseru");
}
toru("round-fuda").addEventListener("animationend", function () {
  toru("round-fuda").classList.remove("miseru");
});

//---- ピンを立てる ----
//地図のクリック, ピンのドラッグ, キーボードの Enter のどれからも呼ばれる
function pinWoTateru(ichi) {
  if (joutai.kotaeta) {
    return;
  }
  joutai.pin = ichi;
  joutai.pinKaisuu = joutai.pinKaisuu + 1;
  if (pinMarker === null) {
    pinMarker = L.marker(ichi, {
      icon: pinNoE(),
      draggable: true,
      keyboard: false,
      title: "あなたのピン"
    }).addTo(chizu);
    pinMarker.on("dragend", function () { pinWoTateru(pinMarker.getLatLng()); });
  } else {
    pinMarker.setLatLng(ichi);
  }
  const kettei = toru("btn-decide");
  kettei.disabled = false;
  kettei.textContent = "ここに決定";
  toru("btn-chizu-moji").textContent = "地図を開く（ピンあり）";
  oshirase("ピンを立てました");
  sePin();
}

//---- 決定 ----
function ketteiSuru() {
  if (joutai.pin === null || joutai.kotaeta) {
    return;
  }
  joutai.kotaeta = true;
  toru("btn-decide").disabled = true;

  const mondai = QUESTIONS[joutai.bangou];
  const kyori = kyoriWoMotomeru(joutai.pin.lat, joutai.pin.lng, mondai.lat, mondai.lng);
  //距離から出した点からヒントの減点を引く. 0点より下げない
  const kihonTen = tokutenWoMotomeru(kyori);
  const tokuten = Math.max(0, kihonTen - joutai.genten);

  const kekka = {
    mondai: mondai,
    kaitou: L.latLng(joutai.pin.lat, joutai.pin.lng),
    kyori: kyori,
    kihonTen: kihonTen,
    genten: joutai.genten,
    hintKazu: joutai.tsukattaHint.length,
    tokuten: tokuten,
    byou: Math.round((performance.now() - joutai.hajimari) / 1000),
    pinKaisuu: joutai.pinKaisuu
  };
  joutai.kiroku.push(kekka);

  chizuWoTojiru(false);
  fudaWoTojiru("hint-panel", "btn-hint", false);
  seKettei();
  kekkaWoHyouji(kekka);
}

//---- 結果 ----
function kekkaWoHyouji(kekka) {
  const mondai = kekka.mondai;
  const h = hyoukaWoKimeru(kekka.tokuten);
  const bangouMoji = "第" + (joutai.bangou + 1) + "問";

  toru("kekka-midashi").textContent = bangouMoji + "の結果";
  const hyouka = toru("kekka-hyouka");
  hyouka.textContent = h.kigou + " " + h.label;
  hyouka.className = "hyouka " + h.key;
  toru("kekka-tokuten").textContent = "0";
  toru("kekka-tokuten-yomi").textContent = kekka.tokuten + "点";
  toru("result-distance").textContent = "あなたのピンは正解から" + kyoriWoKaku(kekka.kyori);
  toru("result-breakdown").textContent = (kekka.genten === 0)
    ? "ヒントなし"
    : "距離の点" + kekka.kihonTen + "点 − ヒント" + kekka.hintKazu + "個" + kekka.genten + "点";

  //得点の棒は0から伸ばす. 1問1000点を全体として, 取れた点とヒントで引かれた点を並べる
  const bou = toru("bou-tokuten");
  const genten = toru("bou-genten");
  bou.style.width = "0%";
  genten.style.width = "0%";

  toru("result-name").textContent = mondai.name;
  toru("result-hint").textContent = mondai.hint;
  toru("result-credit").textContent = shuttenWoKaku(mondai);
  toru("btn-next").textContent = (joutai.bangou === QUESTIONS.length - 1) ? "結果発表を見る" : "次の問題へ";

  gamenWoHyouji("gamen-kekka");
  shinkouWoHyouji();
  midashiNiIdou("gamen-kekka");
  oshirase(bangouMoji + "の結果. " + kekka.tokuten + "点, " + h.label + ". 正解まで" + kyoriWoKaku(kekka.kyori) + ". 正解は" + mondai.name + ".");

  //自分のピンから正解へ線が伸び, 旗が立ったところで点数と音を出す
  enshutsuNo = enshutsuNo + 1;
  const kono = enshutsuNo;
  kekkaChizuWoHyouji(kekka, kono, function () {
    seKekka(kekka.tokuten);
    kazuWoAgeru(toru("kekka-tokuten"), kekka.tokuten, kono);
    bou.style.width = (kekka.tokuten / 10) + "%";
    genten.style.width = (Math.min(kekka.genten, kekka.kihonTen) / 10) + "%";
  });
}

//---- 結果画面の地図 ----
//自分のピンと正解のピンを線で結んで, 両方が入るように表示する
function kekkaChizuWoHyouji(kekka, kono, owattara) {
  if (kekkaChizu === null) {
    kekkaChizu = chizuWoTsukuru("result-map");
    kekkaSou = L.layerGroup().addTo(kekkaChizu);
  }
  kekkaSou.clearLayers();
  kekkaChizu.invalidateSize();

  const kaitou = kekka.kaitou;
  const seikai = L.latLng(kekka.mondai.lat, kekka.mondai.lng);
  kekkaChizu.fitBounds(L.latLngBounds([kaitou, seikai]), {
    animate: false, maxZoom: 16, paddingTopLeft: [40, 60], paddingBottomRight: [40, 70]
  });

  L.marker(kaitou, { icon: pinNoE(), keyboard: false, title: "あなたのピン" }).addTo(kekkaSou);
  const sen = L.polyline([kaitou, kaitou], { color: "#8e2433", weight: 3, dashArray: "6 7" }).addTo(kekkaSou);

  senWoNobasu(sen, kaitou, seikai, kono, function () {
    L.marker(seikai, { icon: hataNoE(), keyboard: false, title: kekka.mondai.name }).addTo(kekkaSou);
    if (kekka.kyori !== null) {          //現地モードで位置が分からなかった時は距離を出さない
      sen.bindTooltip(kyoriWoKaku(kekka.kyori), {
        permanent: true, direction: "center", className: "kyori-fuda"
      }).openTooltip();
    }
    owattara();
  });
}

//線を自分のピンから正解まで少しずつ伸ばす
function senWoNobasu(sen, a, b, kono, owattara) {
  if (ugokiWoHerasu()) {
    sen.setLatLngs([a, b]);
    window.setTimeout(function () {
      if (kono === enshutsuNo) {
        owattara();
      }
    }, 260);            //決定音が鳴り終わってから結果の音を重ねる
    return;
  }
  const t0 = performance.now();
  function koma(t) {
    if (kono !== enshutsuNo) {
      return;           //次へ進んだので止める
    }
    const k = Math.min(1, (t - t0) / ENSHUTSU_SEN);
    const e = 1 - Math.pow(1 - k, 2);
    sen.setLatLngs([a, L.latLng(a.lat + (b.lat - a.lat) * e, a.lng + (b.lng - a.lng) * e)]);
    if (k < 1) {
      window.requestAnimationFrame(koma);
    } else {
      owattara();
    }
  }
  window.requestAnimationFrame(koma);
}

//点数を0から数え上げる
function kazuWoAgeru(el, owari, kono) {
  if (ugokiWoHerasu()) {
    el.textContent = owari;
    return;
  }
  const t0 = performance.now();
  function koma(t) {
    if (kono !== enshutsuNo) {
      el.textContent = owari;
      return;
    }
    const k = Math.min(1, (t - t0) / ENSHUTSU_KAZU);
    const e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(owari * e);
    if (k < 1) {
      window.requestAnimationFrame(koma);
    }
  }
  window.requestAnimationFrame(koma);
}

//---- 次へ ----
function tsugiHe() {
  if (joutai.mode === "gps") {
    ichiranWoHyouji();
    return;
  }
  enshutsuNo = enshutsuNo + 1;     //途中の演出を止める
  joutai.bangou = joutai.bangou + 1;
  if (joutai.bangou < QUESTIONS.length) {
    seTsugi();
    gamenWoHyouji("gamen-game");
    chizu.invalidateSize();
    mondaiWoHyouji();
  } else {
    saishuKekkaWoHyouji();
  }
}

//---- 最終結果 ----
function saishuKekkaWoHyouji() {
  const manten = QUESTIONS.length * 1000;
  const goukei = goukeiWoMotomeru();
  const wariai = goukei / manten;

  let shougou = "";
  let comment = "";
  if (wariai >= 0.7) {
    shougou = "用水名人";
    comment = "よく知っています. もう用水が目印として見えているのだと思います.";
  } else if (wariai >= 0.4) {
    shougou = "用水通";
    comment = "だいたいの位置はつかめています. 実際に歩くともっと分かります.";
  } else {
    shougou = "用水見習い";
    comment = "似たような風景が多かったと思います. 解説を読んでから歩いてみてください.";
  }
  toru("final-manten").textContent = manten;
  toru("final-score").textContent = "0";
  toru("final-score-yomi").textContent = goukei + "点, " + manten + "点満点";
  toru("final-shougou").textContent = shougou;
  toru("final-comment").textContent = comment;
  toru("bou-goukei").style.width = "0%";

  //1問ごとの結果と, 現地の Google マップへのリンク
  const tbody = toru("final-list");
  tbody.replaceChildren();
  joutai.kiroku.forEach(function (k, i) {
    const tr = document.createElement("tr");
    const naiyou = [
      ["bangou", "", "第" + (i + 1) + "問"],
      ["mei", "", k.mondai.name],
      ["tokuten", "得点", k.tokuten + "点"],
      ["zure", "ずれ", kyoriWoKaku(k.kyori)],
      ["hint", "ヒント", (k.hintKazu === 0) ? "なし" : k.hintKazu + "個"],
      ["jikan", "時間", k.byou + "秒"]
    ];
    for (const [cls, label, moji] of naiyou) {
      const td = document.createElement("td");
      td.className = cls;
      if (label !== "") {
        td.dataset.label = label;
      }
      td.textContent = moji;
      tr.appendChild(td);
    }
    const td = document.createElement("td");
    td.className = "link";
    const a = document.createElement("a");
    a.href = "https://www.google.com/maps?q=" + k.mondai.lat + "," + k.mondai.lng;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Googleマップで開く";
    const yomi = document.createElement("span");
    yomi.className = "sr-only";
    yomi.textContent = "（" + k.mondai.name + ", 新しいタブ）";
    a.appendChild(yomi);
    td.appendChild(a);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });

  seOwari();
  gamenWoHyouji("gamen-saishu");
  shinkouWoHyouji();
  saishuChizuWoHyouji();
  midashiNiIdou("gamen-saishu");
  oshirase("結果発表. 合計" + goukei + "点. " + shougou + ".");

  enshutsuNo = enshutsuNo + 1;
  kazuWoAgeru(toru("final-score"), goukei, enshutsuNo);
  window.requestAnimationFrame(function () {
    toru("bou-goukei").style.width = (goukei / manten * 100) + "%";
  });
}

//全問の正解と自分のピンを1枚の地図に載せる. 番号で対応が分かる
function saishuChizuWoHyouji() {
  if (saishuChizu === null) {
    saishuChizu = chizuWoTsukuru("final-map");
    saishuSou = L.layerGroup().addTo(saishuChizu);
  }
  saishuSou.clearLayers();
  saishuChizu.invalidateSize();

  const ten = [];
  joutai.kiroku.forEach(function (k, i) {
    const seikai = L.latLng(k.mondai.lat, k.mondai.lng);
    L.polyline([k.kaitou, seikai], { color: "#8e2433", weight: 2, dashArray: "4 6", opacity: 0.8 }).addTo(saishuSou);
    L.marker(k.kaitou, { icon: pinNoE(i + 1), keyboard: false, title: "第" + (i + 1) + "問 あなたのピン" }).addTo(saishuSou);
    L.marker(seikai, { icon: hataNoE(i + 1), keyboard: false, title: "第" + (i + 1) + "問 " + k.mondai.name })
      .bindPopup(k.mondai.name)
      .addTo(saishuSou);
    ten.push(k.kaitou, seikai);
  });
  saishuChizu.fitBounds(L.latLngBounds(ten), {
    animate: false, maxZoom: 15, paddingTopLeft: [30, 40], paddingBottomRight: [30, 60]
  });
}

//---- 結果をコピー ----
//遊んだ人が結果を貼り付けられるように. 予備測定でアンケートに貼ってもらう時にも使える
function kekkaNoBunsho() {
  const manten = QUESTIONS.length * 1000;
  const gyou = ["金沢用水ジオゲッサー " + goukeiWoMotomeru() + "/" + manten + "点 " + toru("final-shougou").textContent];
  joutai.kiroku.forEach(function (k, i) {
    gyou.push("第" + (i + 1) + "問 " + k.mondai.name + " " + k.tokuten + "点 ずれ" + kyoriWoKaku(k.kyori)
      + " ヒント" + ((k.hintKazu === 0) ? "なし " : k.hintKazu + "個 ") + k.byou + "秒 ピン" + k.pinKaisuu + "回");
  });
  if (location.protocol.startsWith("http")) {
    gyou.push(location.origin + location.pathname);
  }
  return gyou.join("\n");
}

function kekkaWoCopy() {
  const bun = kekkaNoBunsho();
  const b = toru("btn-copy");
  function dekita() {
    b.textContent = "コピーしました";
    oshirase("結果をコピーしました");
    window.setTimeout(function () { b.textContent = "結果をコピー"; }, 2000);
  }
  function dame() {
    oshirase("コピーできませんでした");
    b.textContent = "コピーできませんでした";
    window.setTimeout(function () { b.textContent = "結果をコピー"; }, 2000);
  }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(bun).then(dekita, function () {
      furuiCopy(bun) ? dekita() : dame();
    });
  } else {
    furuiCopy(bun) ? dekita() : dame();
  }
}

//クリップボードAPIが使えない時（http で開いた時など）の予備
function furuiCopy(bun) {
  const ta = document.createElement("textarea");
  ta.value = bun;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (e) {
    ok = false;
  }
  ta.remove();
  return ok;
}

//---- 現地で探す（GPS） ----
//写真とヒントを頼りに本物の用水まで歩き, 正解の地点の近くに入ったら到着にする.
//位置情報はこの端末の中で判定に使うだけで, どこにも送らない.
const GPS_KIROKU = "yousui-geo-gps";   //見つけた記録を覚えておく名前（localStorage）

const gps = {
  kansi: null,        //watchPosition の番号. 止める時に使う
  ichi: null,         //今の位置 { lat, lng, seido }. seido は誤差の目安（m）
  maru: null,         //地図の上の自分の位置
  wa: null,           //誤差の円
  renzoku: 0,         //続けて範囲に入った回数. GPSのぶれで到着にならないよう2回続けて確かめる
  test: false,        //テスト用. 地図を押した所を今の位置にする
  mae: "",            //前に読み上げた状態. 同じことを何度も読ませない為
  matsu: null,        //位置が来るのを待つタイマー
  akirameMae: false,  //答え合わせを1回押したか
  keshiMae: false     //記録を消すを1回押したか
};

function modeWoKaeru(mode) {
  joutai.mode = mode;
  document.body.dataset.mode = mode;
}

//到着の範囲. 問題に hankei があればそちら, 無ければ questions.js の GPS_HANKEI
function gpsHankei(mondai) {
  if (typeof mondai.hankei === "number") {
    return mondai.hankei;
  }
  return (typeof GPS_HANKEI === "number") ? GPS_HANKEI : 50;
}

function gpsSeidoJougen() {
  return (typeof GPS_SEIDO_JOUGEN === "number") ? GPS_SEIDO_JOUGEN : 50;
}

//見つけた記録. 読めない環境では覚えないだけで, 遊ぶことはできる
function gpsKirokuWoYomu() {
  try {
    return JSON.parse(localStorage.getItem(GPS_KIROKU)) || {};
  } catch (e) {
    return {};
  }
}
function gpsKirokuWoKaku() {
  try {
    localStorage.setItem(GPS_KIROKU, JSON.stringify(gpsKiroku));
  } catch (e) {
    //覚えられなくても遊べるので何もしない
  }
}
let gpsKiroku = gpsKirokuWoYomu();

//かかった時間を「12分30秒」のように書く
function jikanWoKaku(byou) {
  if (byou < 60) {
    return byou + "秒";
  }
  const fun = Math.floor(byou / 60);
  if (fun < 60) {
    return fun + "分" + (byou % 60) + "秒";
  }
  return Math.floor(fun / 60) + "時間" + (fun % 60) + "分";
}

//注意の画面を出す
function gpsChuuiWoHyouji() {
  audioWoYoui();
  modeWoKaeru("gps");
  toru("gps-chui-error").hidden = true;
  toru("btn-gps-test").hidden = (location.hash !== "#test");
  gamenWoHyouji("gamen-gps-chui");
  midashiNiIdou("gamen-gps-chui");
}

function gpsErrorWoDasu(bun) {
  const el = toru("gps-chui-error");
  el.textContent = bun;
  el.hidden = false;
  toru("btn-gps-test").hidden = false;   //位置が取れない時は, テスト用の遊び方を出す
}

//位置情報を使い始める. ブラウザが許可を聞いてくるのはここ
function gpsWoHajimeru() {
  gps.test = false;
  if (!navigator.geolocation || !window.isSecureContext) {
    gpsErrorWoDasu("この画面では位置情報が使えません. https で始まるページで開いてください.");
    return;
  }
  gpsWoTomeru();
  gps.kansi = navigator.geolocation.watchPosition(gpsIchiWoUkeru, gpsNoError, {
    enableHighAccuracy: true, maximumAge: 5000, timeout: 20000
  });
  //いつまでも返事が来ない環境（埋め込みのページなど）の為の見張り
  gps.matsu = window.setTimeout(function () {
    if (gps.ichi === null && joutai.mode === "gps") {
      gpsJoutaiWoKaku("位置がまだ取れていません. 外の空が見える所で少し待ってください");
    }
  }, 15000);
  ichiranWoHyouji();
}

function gpsTestWoHajimeru() {
  gpsWoTomeru();
  gps.test = true;
  gps.ichi = null;
  ichiranWoHyouji();
}

function gpsWoTomeru() {
  if (gps.kansi !== null) {
    navigator.geolocation.clearWatch(gps.kansi);
    gps.kansi = null;
  }
  if (gps.matsu !== null) {
    window.clearTimeout(gps.matsu);
    gps.matsu = null;
  }
}

function gpsNoError(e) {
  if (e.code === 1) {
    //許可されなかった. 注意の画面に戻って, 設定を直す方法を出す
    gpsWoTomeru();
    gamenWoHyouji("gamen-gps-chui");
    gpsErrorWoDasu("位置情報の利用が許可されませんでした. ブラウザやスマホの設定でこのページに位置情報を許可してから, もう一度押してください.");
    midashiNiIdou("gamen-gps-chui");
    return;
  }
  gpsJoutaiWoKaku("位置が取れていません. 外の空が見える所で少し待ってください");
}

//新しい位置が来た時. 地図と札を書き直して, 到着したかを調べる
function gpsIchiWoUkeru(pos) {
  gps.ichi = { lat: pos.coords.latitude, lng: pos.coords.longitude, seido: pos.coords.accuracy };
  gpsIchiWoKaku();
  toutatsuWoShiraberu();
}

function gpsIchiWoKaku() {
  toru("gps-seido").textContent = gps.test
    ? "テスト中"
    : (gps.ichi === null ? "探しています" : "±" + Math.round(gps.ichi.seido) + "m");
  if (chizu === null || gps.ichi === null) {
    return;
  }
  const basho = [gps.ichi.lat, gps.ichi.lng];
  if (gps.maru === null) {
    gps.wa = L.circle(basho, {
      radius: gps.ichi.seido, interactive: false,
      color: "#2b8fb0", weight: 1, fillColor: "#5cc0d4", fillOpacity: 0.15
    }).addTo(chizu);
    gps.maru = L.circleMarker(basho, {
      radius: 8, interactive: false,
      color: "#ffffff", weight: 3, fillColor: "#1f7fa8", fillOpacity: 1
    }).addTo(chizu);
  } else {
    gps.wa.setLatLng(basho).setRadius(gps.ichi.seido);
    gps.maru.setLatLng(basho);
  }
}

//探している間の状態を書く. 変わった時だけ読み上げる
function gpsJoutaiWoKaku(bun) {
  toru("gps-joutai").textContent = bun;
  if (bun !== gps.mae) {
    gps.mae = bun;
    if (document.body.dataset.gamen === "gamen-game") {
      oshirase(bun);
    }
  }
}

//正解の範囲に入ったか. 正解までの距離は画面に出さない（出すと答えになってしまう為）
function toutatsuWoShiraberu() {
  if (joutai.mode !== "gps" || document.body.dataset.gamen !== "gamen-game" || joutai.kotaeta) {
    return;
  }
  if (gps.ichi === null) {
    gpsJoutaiWoKaku(gps.test ? "テスト中: 地図を押した所が今いる位置になります" : "位置を探しています");
    return;
  }
  if (gps.ichi.seido > gpsSeidoJougen()) {
    gps.renzoku = 0;
    gpsJoutaiWoKaku("位置のずれが大きい（±" + Math.round(gps.ichi.seido) + "m）. 外の空が見える所で少し待ってください");
    return;
  }
  const mondai = QUESTIONS[joutai.bangou];
  const kyori = kyoriWoMotomeru(gps.ichi.lat, gps.ichi.lng, mondai.lat, mondai.lng);
  if (kyori <= gpsHankei(mondai)) {
    gps.renzoku = gps.renzoku + 1;
    if (gps.test || gps.renzoku >= 2) {
      toutatsuSuru(kyori);
      return;
    }
  } else {
    gps.renzoku = 0;
  }
  gpsJoutaiWoKaku(gps.test
    ? "テスト中: 地図を押した所が今いる位置になります"
    : "まだ着いていません. 写真とヒントを頼りに探してください");
}

//到着. 1000点からヒントの分を引く. かかった時間は記録だけ
function toutatsuSuru(kyori) {
  joutai.kotaeta = true;
  const mondai = QUESTIONS[joutai.bangou];
  const kekka = gpsKekkaWoTsukuru(mondai, kyori, Math.max(0, 1000 - joutai.genten), true);
  gpsKirokuWoNokosu(mondai, kekka);
  if (navigator.vibrate) {
    navigator.vibrate([120, 60, 120]);
  }
  seOwari();
  gpsKekkaWoHyouji(kekka);
}

//着く前に答え合わせをする. 今いる所から正解までの距離で点を出す（地図で当てる時と同じ式）.
//押し間違いを防ぐ為, 2回押した時だけ答え合わせする
function akirameru() {
  const b = toru("btn-akirameru");
  if (joutai.kotaeta) {
    return;
  }
  if (!gps.akirameMae) {
    gps.akirameMae = true;
    b.textContent = "もう一度押すと答え合わせ";
    window.setTimeout(function () {
      gps.akirameMae = false;
      b.textContent = "ここで答え合わせ";
    }, 3000);
    return;
  }
  joutai.kotaeta = true;
  const mondai = QUESTIONS[joutai.bangou];
  let kekka;
  if (gps.ichi === null) {
    //位置が分からない時は距離が出せないので0点
    kekka = gpsKekkaWoTsukuru(mondai, null, 0, false);
    kekka.kihonTen = 0;
  } else {
    const kyori = kyoriWoMotomeru(gps.ichi.lat, gps.ichi.lng, mondai.lat, mondai.lng);
    const kihonTen = tokutenWoMotomeru(kyori);
    kekka = gpsKekkaWoTsukuru(mondai, kyori, Math.max(0, kihonTen - joutai.genten), false);
    kekka.kihonTen = kihonTen;
  }
  gpsKirokuWoNokosu(mondai, kekka);
  seKekka(kekka.tokuten);
  gpsKekkaWoHyouji(kekka);
}

//記録を残す. 同じ問題を何度やっても, 良かった方を残す（到着は答え合わせより上）
function gpsKirokuWoNokosu(mondai, kekka) {
  const mae = gpsKiroku[mondai.id];
  const maeToutatsu = mae ? (mae.toutatsu === true || mae.akirameta === false) : false;
  const yoi = !mae
    || (kekka.toutatsu && !maeToutatsu)
    || (kekka.toutatsu === maeToutatsu && kekka.tokuten > mae.tokuten);
  if (yoi) {
    gpsKiroku[mondai.id] = { tokuten: kekka.tokuten, byou: kekka.byou, hintKazu: kekka.hintKazu, toutatsu: kekka.toutatsu };
    gpsKirokuWoKaku();
  }
}

function gpsKekkaWoTsukuru(mondai, kyori, tokuten, toutatsu) {
  return {
    mondai: mondai,
    kaitou: (gps.ichi === null) ? L.latLng(mondai.lat, mondai.lng) : L.latLng(gps.ichi.lat, gps.ichi.lng),
    kyori: kyori,
    kihonTen: 1000,
    genten: joutai.genten,
    hintKazu: joutai.tsukattaHint.length,
    tokuten: tokuten,
    byou: Math.round((performance.now() - joutai.hajimari) / 1000),
    toutatsu: toutatsu
  };
}

//到着とあきらめた時の結果. 地図で当てる時の結果画面を使い回す
function gpsKekkaWoHyouji(kekka) {
  const mondai = kekka.mondai;
  const bangouMoji = "第" + (joutai.bangou + 1) + "問";
  chizuWoTojiru(false);
  fudaWoTojiru("hint-panel", "btn-hint", false);

  toru("kekka-midashi").textContent = bangouMoji + (kekka.toutatsu ? "に到着" : "の答え合わせ");
  const hyouka = toru("kekka-hyouka");
  if (kekka.toutatsu) {
    hyouka.textContent = "◎ 到着";
    hyouka.className = "hyouka chikai";
  } else {
    const h = hyoukaWoKimeru(kekka.tokuten);
    hyouka.textContent = h.kigou + " " + h.label;
    hyouka.className = "hyouka " + h.key;
  }
  toru("kekka-tokuten").textContent = "0";
  toru("kekka-tokuten-yomi").textContent = kekka.tokuten + "点";
  if (kekka.toutatsu) {
    toru("result-distance").textContent = "見つけるまで" + jikanWoKaku(kekka.byou);
  } else if (kekka.kyori !== null) {
    toru("result-distance").textContent = "今いる所から正解まで" + kyoriWoKaku(kekka.kyori);
  } else {
    toru("result-distance").textContent = "位置が分からなかったので0点. 正解は地図の旗の所";
  }
  if (kekka.genten === 0) {
    toru("result-breakdown").textContent = "ヒントなし";
  } else {
    toru("result-breakdown").textContent = (kekka.toutatsu ? "到着1000点" : "距離の点" + kekka.kihonTen + "点")
      + " − ヒント" + kekka.hintKazu + "個" + kekka.genten + "点";
  }
  const bou = toru("bou-tokuten");
  const genten = toru("bou-genten");
  bou.style.width = "0%";
  genten.style.width = "0%";

  toru("result-name").textContent = mondai.name;
  toru("result-hint").textContent = mondai.hint;
  toru("result-credit").textContent = shuttenWoKaku(mondai);
  //あきらめた時は, 正解の場所へ行けるように地図のリンクを出す
  toru("result-link").hidden = kekka.toutatsu;
  toru("result-link-a").href = "https://www.google.com/maps?q=" + mondai.lat + "," + mondai.lng;
  toru("btn-next").textContent = "ほかの用水を探す";

  gamenWoHyouji("gamen-kekka");
  midashiNiIdou("gamen-kekka");
  oshirase(kekka.toutatsu
    ? bangouMoji + "に到着. " + kekka.tokuten + "点. ここは" + mondai.name + "."
    : bangouMoji + "の答え合わせ. " + kekka.tokuten + "点. 答えは" + mondai.name + ".");

  enshutsuNo = enshutsuNo + 1;
  const kono = enshutsuNo;
  kekkaChizuWoHyouji(kekka, kono, function () {
    kazuWoAgeru(toru("kekka-tokuten"), kekka.tokuten, kono);
    bou.style.width = (kekka.tokuten / 10) + "%";
    genten.style.width = (Math.min(kekka.genten, kekka.kihonTen) / 10) + "%";
  });
}

//問題の一覧. 好きな問題を選んで探しに行く. 見つけた問題は名前も出す
function ichiranWoHyouji() {
  enshutsuNo = enshutsuNo + 1;
  const waku = toru("gps-cards");
  waku.replaceChildren();
  let mitsuketa = 0;
  let goukei = 0;
  QUESTIONS.forEach(function (m, i) {
    const k = gpsKiroku[m.id];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "gps-card";
    const e = document.createElement("span");
    e.className = "gps-card-e";
    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.onerror = function () {
      img.remove();
      e.textContent = "写真なし";
    };
    img.src = m.photo;
    e.appendChild(img);
    const mei = document.createElement("span");
    mei.className = "gps-card-mei";
    const joutaiMoji = document.createElement("span");
    joutaiMoji.className = "gps-card-joutai";
    const toutatsu = k ? (k.toutatsu === true || k.akirameta === false) : false;
    if (k && toutatsu) {
      b.classList.add("sumi");
      mei.textContent = "第" + (i + 1) + "問 " + m.name;
      joutaiMoji.textContent = "到着 " + k.tokuten + "点";
      mitsuketa = mitsuketa + 1;
      goukei = goukei + k.tokuten;
    } else if (k) {
      mei.textContent = "第" + (i + 1) + "問 " + m.name;
      joutaiMoji.textContent = "答え合わせ " + k.tokuten + "点";
      goukei = goukei + k.tokuten;
    } else {
      mei.textContent = "第" + (i + 1) + "問";
      joutaiMoji.textContent = "まだ";
    }
    b.append(e, mei, joutaiMoji);
    b.addEventListener("click", function () { gpsMondaiWoHiraku(i); });
    waku.appendChild(b);
  });
  toru("gps-matome").textContent = "見つけた用水 " + mitsuketa + "/" + QUESTIONS.length + " 合計" + goukei + "点";
  toru("gps-test-chuu").hidden = !gps.test;
  gpsIchiWoKaku();
  gamenWoHyouji("gamen-gps-ichiran");
  midashiNiIdou("gamen-gps-ichiran");
}

//問題を選んで探し始める. 写真とヒントと地図は, 地図で当てる時と同じ画面を使う
function gpsMondaiWoHiraku(i) {
  joutai.bangou = i;
  gps.renzoku = 0;
  gps.akirameMae = false;
  gps.mae = "";
  toru("btn-akirameru").textContent = "ここで答え合わせ";
  gamenWoHyouji("gamen-game");
  chizuWoYoui();
  mondaiWoHyouji();
  if (gps.ichi !== null) {
    chizu.setView([gps.ichi.lat, gps.ichi.lng], 15, { animate: false });
  }
  gpsIchiWoKaku();
  toutatsuWoShiraberu();
}

function genzaichiNiModosu() {
  if (gps.ichi !== null) {
    chizu.setView([gps.ichi.lat, gps.ichi.lng], Math.max(chizu.getZoom(), 15));
  }
}

//記録を消す. これも2回押した時だけ
function gpsKirokuWoKesu() {
  const b = toru("btn-gps-keshi");
  if (!gps.keshiMae) {
    gps.keshiMae = true;
    b.textContent = "もう一度押すと消える";
    window.setTimeout(function () {
      gps.keshiMae = false;
      b.textContent = "記録を消す";
    }, 3000);
    return;
  }
  gps.keshiMae = false;
  b.textContent = "記録を消す";
  gpsKiroku = {};
  gpsKirokuWoKaku();
  ichiranWoHyouji();
  oshirase("見つけた記録を消しました");
}

function gpsWoOwaru() {
  gpsWoTomeru();
  gps.test = false;
  modeWoKaeru("chizu");
  gamenWoHyouji("gamen-top");
  midashiNiIdou("gamen-top");
}

//---- 写真の出典表示 ----
//questions.js の PHOTO_CREDIT を1か所直せば, 3つの画面に反映される.
//自分たちで撮った写真など, 問題ごとに出典が違う時は, その問題に credit: "写真: …" を書けばそちらが出る
function shuttenWoKaku(mondai) {
  return mondai.credit || PHOTO_CREDIT;
}
//トップ画面には, 使っている出典をすべて並べる. 問題ごとの出典には元の写真のページ (creditUrl) も添える
(function () {
  const top = toru("top-credit");
  const narabi = [];
  QUESTIONS.forEach(function (m) {
    const moji = m.credit ? m.credit + (m.creditUrl ? " " + m.creditUrl : "") : PHOTO_CREDIT;
    if (narabi.indexOf(moji) === -1) narabi.push(moji);
  });
  top.textContent = "";
  narabi.forEach(function (moji, i) {
    if (i > 0) top.appendChild(document.createElement("br"));
    top.appendChild(document.createTextNode(moji));
  });
})();

//---- ボタンの登録 ----
toru("btn-start").addEventListener("click", gameWoHajimeru);
toru("btn-decide").addEventListener("click", ketteiSuru);
toru("btn-next").addEventListener("click", tsugiHe);
toru("btn-retry").addEventListener("click", gameWoHajimeru);
toru("btn-copy").addEventListener("click", kekkaWoCopy);
toru("btn-oto").addEventListener("click", onseiWoKirikae);
toru("btn-chizu").addEventListener("click", chizuWoHiraku);
toru("btn-chizu-tojiru").addEventListener("click", function () { chizuWoTojiru(true); });
toru("btn-chizu-ookisa").addEventListener("click", chizuNoOokisaWoKirikae);
toru("btn-hint").addEventListener("click", hintWoKirikae);
toru("btn-hint-tojiru").addEventListener("click", function () { fudaWoTojiru("hint-panel", "btn-hint", true); });
//Esc で開いている札を閉じる
document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape" || document.body.dataset.gamen !== "gamen-game") {
    return;
  }
  if (toru("hint-panel").classList.contains("hiraita")) {
    fudaWoTojiru("hint-panel", "btn-hint", true);
  } else if (sumahoKa()) {
    chizuWoTojiru(true);
  }
});
toru("btn-gps").addEventListener("click", gpsChuuiWoHyouji);
toru("btn-gps-hajimeru").addEventListener("click", gpsWoHajimeru);
toru("btn-gps-test").addEventListener("click", gpsTestWoHajimeru);
toru("btn-gps-top").addEventListener("click", gpsWoOwaru);
toru("btn-gps-owari").addEventListener("click", gpsWoOwaru);
toru("btn-gps-keshi").addEventListener("click", gpsKirokuWoKesu);
toru("btn-gps-modoru").addEventListener("click", ichiranWoHyouji);
toru("btn-akirameru").addEventListener("click", akirameru);
toru("btn-genzaichi").addEventListener("click", genzaichiNiModosu);
shashinNoSousaWoTsukeru();

//最初はトップ画面
modeWoKaeru("chizu");
shikumiWoHyouji();
onseiBotanWoHyouji();
gamenWoHyouji("gamen-top");