/*金沢用水ジオゲッサー
  黒漆に金の蒔絵のように, 夜の藍の地に金だけを光らせる.
  写真を画面いっぱいに出し, 地図と札を上に重ねる（ジオゲッサーの遊び方に合わせた形）.
  色の意味: 金＝押すもの・得点, 水色＝フォーカス, 臙脂＝正解の旗と減点*/

:root {
  --yoru: #0c1524;        /*一番奥の地*/
  --ai: #142238;          /*札*/
  --ai2: #1c2f4c;         /*札の中の一段明るい所*/
  --moji: #f2f4f7;
  --moji-usui: #a8b5c6;
  --sen: rgba(255, 255, 255, 0.14);
  --sen-koi: rgba(255, 255, 255, 0.32);
  --kin: #e8c65a;         /*金箔*/
  --kin-koi: #c9a43a;
  --mizu: #5cc0d4;        /*フォーカスの輪*/
  --enji: #8e2433;        /*地図の上の正解の旗*/
  --enji-akarui: #ff8f9b; /*暗い地の上の減点*/
  --hud: rgba(12, 21, 36, 0.74);

  --moji-f: "BIZ UDPGothic", "Hiragino Sans", "Noto Sans JP", "Yu Gothic UI", "Meiryo", sans-serif;
  --dai-f: "Dela Gothic One", "BIZ UDPGothic", "Hiragino Sans", "Noto Sans JP", sans-serif;

  --obi-takasa: 3.75rem;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

[hidden] {
  display: none !important;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  font-family: var(--moji-f);
  font-size: 1rem;
  line-height: 1.8;
  color: var(--moji);
  background: var(--yoru);
}

h1,
h2,
h3 {
  font-family: var(--dai-f);
  font-weight: 400;
  line-height: 1.3;
  margin: 0;
}

p {
  margin: 0;
}

a {
  color: var(--kin);
  text-underline-offset: 0.2em;
}

:focus-visible {
  outline: 3px solid var(--mizu);
  outline-offset: 2px;
}
[tabindex="-1"]:focus {
  outline: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.nowrap {
  white-space: nowrap;
}
.credit {
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--moji-usui);
  overflow-wrap: anywhere; /*出典の長いURLが画面からはみ出さないように*/
}
.hosoku {
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--moji-usui);
}
.hosoku strong {
  color: var(--moji);
  margin: 0 0.1em;
}
.lead {
  font-size: 1.0625rem;
}

/*---- ボタン ----*/
.btn-shu,
.btn-fuku {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 3rem;
  padding: 0.5rem 1.5rem;
  font-family: var(--dai-f);
  font-size: 1.0625rem;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: 0.04em;
  border-radius: 999px;
  cursor: pointer;
}
/*主な操作は金. 押すと少し沈む*/
.btn-shu {
  color: var(--yoru);
  background: var(--kin);
  border: none;
  box-shadow: 0 4px 0 var(--kin-koi);
  transform: translateY(0);
  transition: transform 0.06s, box-shadow 0.06s, background-color 0.12s;
}
.btn-shu:hover {
  background: #f1d57a;
}
.btn-shu:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 var(--kin-koi);
}
.btn-shu:disabled {
  color: #9fb0c4;
  background: #2b3b52;
  box-shadow: 0 4px 0 #1d2a3d;
  transform: none;
  cursor: not-allowed;
}
.btn-fuku {
  color: var(--moji);
  background: transparent;
  border: 2px solid var(--sen-koi);
}
.btn-fuku:hover {
  background: rgba(255, 255, 255, 0.08);
}
/*写真の上に浮かぶボタン*/
.btn-hud {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  padding: 0 1rem;
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--moji);
  background: var(--hud);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  cursor: pointer;
}
.btn-hud:hover {
  background: rgba(28, 47, 76, 0.9);
}
.btn-hud svg {
  width: 1.25rem;
  height: 1.25rem;
}
.btn-maru {
  width: 2.75rem;
  padding: 0;
  justify-content: center;
}
.btn-tojiru {
  min-height: 2.75rem;
  padding: 0 1rem;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--moji);
  background: transparent;
  border: 1px solid var(--sen-koi);
  border-radius: 999px;
  cursor: pointer;
}

/*---- 上の帯 ----*/
.obi {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: var(--obi-takasa);
  padding: 0.5rem 1rem;
  background: var(--yoru);
  border-bottom: 1px solid var(--sen);
}
.obi-mei {
  font-family: var(--dai-f);
  font-size: 1rem;
  letter-spacing: 0.04em;
  white-space: nowrap;
  color: var(--kin);
}
.shinkou {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
}
/*問題と合計点の札*/
.hud-fuda {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 4.5rem;
  padding: 0.2rem 0.85rem 0.3rem;
  line-height: 1.15;
  background: var(--hud);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
.hud-label {
  font-size: 0.6875rem;
  color: var(--moji-usui);
}
.hud-fuda strong {
  font-family: var(--dai-f);
  font-weight: 400;
  font-size: 1.125rem;
  font-variant-numeric: tabular-nums;
}
.hud-tani {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

/*進み具合. 1本の水路に5つの水門が並んでいる形*/
.suiro {
  display: flex;
  align-items: center;
  margin: 0 0.5rem 0 0;
  padding: 0;
  list-style: none;
}
.suiro li {
  position: relative;
  width: 0.875rem;
  height: 0.875rem;
  border-radius: 50%;
  background: #34465f;
  border: 2px solid #34465f;
}
.suiro li + li {
  margin-left: 1rem;
}
.suiro li + li::before {
  content: "";
  position: absolute;
  top: 50%;
  right: 100%;
  width: 1.125rem;
  height: 2px;
  margin-right: 1px;
  background: #34465f;
  transform: translateY(-50%);
}
.suiro li.sumi::before,
.suiro li.ima::before {
  background: var(--kin-koi);
}
.suiro li.ima {
  background: var(--yoru);
  border-color: var(--moji);
}
/*答えた問題. 近いほど中が詰まる（色だけに頼らない）*/
.suiro li.sumi {
  border-color: var(--kin);
}
.suiro li.sumi.chikai {
  background: var(--kin);
}
.suiro li.sumi.mazumazu {
  background: radial-gradient(circle, var(--kin) 0 38%, var(--yoru) 42%);
}
.suiro li.sumi.tooi {
  background: var(--yoru);
}

.btn-oto {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.75rem;
  margin-left: auto;
  padding: 0 0.85rem;
  font: inherit;
  font-size: 0.875rem;
  color: var(--moji);
  background: var(--hud);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
}
.shinkou:not([hidden]) ~ .btn-oto {
  margin-left: 0;
}
.oto-e {
  width: 1.25rem;
  height: 1.25rem;
}
.oto-joutai {
  min-width: 2em;
  font-weight: 700;
}
.btn-oto[aria-pressed="true"] .oto-batsu,
.btn-oto[aria-pressed="false"] .oto-nami {
  display: none;
}

/*出題中は帯を写真の上に重ねる*/
body[data-gamen="gamen-game"] .obi {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: linear-gradient(rgba(12, 21, 36, 0.85), rgba(12, 21, 36, 0));
  border-bottom: none;
}

/*---- 画面 ----*/
.gamen {
  display: none;
}
.gamen.active {
  display: block;
}

/*---- ①トップ ----*/
.hero {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: min(calc(100svh - var(--obi-takasa)), 46rem);
  padding: 3rem max(1.25rem, calc(50% - 32rem));
  overflow: hidden;
  background:
    radial-gradient(ellipse at 70% 40%, rgba(92, 192, 212, 0.12), transparent 60%),
    var(--yoru);
}
.hero-e,
.hero-e svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
/*絵は題字と重ならないように, スマホでは上半分, PCでは右側に置いて端をぼかす*/
.hero-e {
  bottom: 48%;
  height: auto;
  -webkit-mask-image: linear-gradient(#000 60%, transparent);
  mask-image: linear-gradient(#000 60%, transparent);
}
.e-kawa {
  fill: none;
  stroke: #1a2c47;
  stroke-width: 34;
  stroke-linecap: round;
}
.e-kawa-hosoi {
  stroke-width: 20;
}
/*用水は金の細い線. 蒔絵の筋のように*/
.e-yousui {
  fill: none;
  stroke: var(--kin);
  stroke-width: 2.2;
  stroke-linecap: round;
  opacity: 0.45;
}
.e-ankyo {
  stroke-dasharray: 2 7;
}
.e-sen {
  stroke: var(--enji-akarui);
  stroke-width: 2.5;
  stroke-dasharray: 6 6;
}
.e-pin path {
  fill: var(--moji);
  stroke: var(--yoru);
  stroke-width: 2;
}
.e-pin circle {
  fill: var(--kin);
}
.e-hata-bou {
  stroke: var(--moji);
  stroke-width: 2.5;
}
.e-hata-nuno {
  fill: #c23a4c;
  stroke: var(--yoru);
  stroke-width: 1.5;
}
.hero-naka {
  position: relative;
  max-width: 36rem;
}
.top-midashi {
  font-size: clamp(2.75rem, 9vw, 5rem);
  line-height: 1.08;
  letter-spacing: 0.02em;
  color: var(--moji);
  text-shadow: 0 2px 24px rgba(12, 21, 36, 0.9);
}
.top-midashi span {
  display: block;
}
.top-midashi span + span {
  color: var(--kin);
}
.hero .lead {
  max-width: 30em;
  margin-top: 1.25rem;
  text-shadow: 0 1px 12px rgba(12, 21, 36, 0.95);
}
.top-hajime {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-top: 2rem;
}
.btn-start {
  min-height: 4rem;
  min-width: min(100%, 20rem);
  padding: 0.5rem 2.5rem;
  font-size: 1.375rem;
}
.chizu-chuui {
  margin-top: 1rem;
  max-width: 34em;
}

.top-shita {
  padding: 1rem 1.25rem 4rem;
  background: var(--ai);
  border-top: 1px solid var(--sen);
}
.top-setsu {
  max-width: 46rem;
  margin: 0 auto;
  padding-top: 2.5rem;
}
.top-setsu h2 {
  font-size: 1.375rem;
  margin-bottom: 0.85rem;
  color: var(--kin);
}
.top-setsu > p {
  max-width: 38em;
}

/*遊び方. 順番どおりに水が流れていく*/
.tejun {
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: tejun;
}
.tejun li {
  position: relative;
  padding: 0 0 1.25rem 3.25rem;
  counter-increment: tejun;
  color: var(--moji-usui);
}
.tejun li::before {
  content: counter(tejun);
  position: absolute;
  left: 0;
  top: 0;
  width: 2.25rem;
  height: 2.25rem;
  font-family: var(--dai-f);
  line-height: 2.25rem;
  text-align: center;
  color: var(--yoru);
  background: var(--kin);
  border-radius: 50%;
}
.tejun li:not(:last-child)::after {
  content: "";
  position: absolute;
  left: calc(1.125rem - 1px);
  top: 2.25rem;
  bottom: 0;
  width: 2px;
  background: var(--kin);
  opacity: 0.35;
}
.tejun strong {
  display: block;
  font-size: 1.0625rem;
  line-height: 2.25rem;
  color: var(--moji);
}

.shikumi {
  display: grid;
  align-items: start;
  gap: 1.25rem;
  margin-bottom: 0.75rem;
}
.hyou {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
.hyou caption {
  text-align: left;
  font-weight: 700;
  padding-bottom: 0.35rem;
}
.hyou th,
.hyou td {
  padding: 0.5rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--sen);
}
.hyou thead th {
  font-size: 0.8125rem;
  font-weight: 400;
  color: var(--moji-usui);
  background: var(--ai2);
}
.hyou tbody th {
  font-weight: 400;
}
.hyou td:last-child,
.hyou th:last-child {
  text-align: right;
}
.hyou td {
  font-weight: 700;
}
.hyou .genten {
  color: var(--enji-akarui);
}

/*---- ②出題 ----*/
.gamen-game.active {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #000;
}

/*写真の舞台. 画面いっぱい. 周りは同じ写真をぼかして埋める*/
.shashin-butai {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  cursor: grab;
}
.shashin-butai.tsukande {
  cursor: grabbing;
}
.shashin-bokashi {
  position: absolute;
  inset: -3rem;
  background-size: cover;
  background-position: center;
  filter: blur(28px) brightness(0.5) saturate(1.1);
}
#photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform-origin: center;
  user-select: none;
  -webkit-user-select: none;
  -webkit-user-drag: none;
}
.photo-missing {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 1rem;
  text-align: center;
  color: var(--moji-usui);
  background: var(--ai);
}
.photo-missing-moji {
  font-family: var(--dai-f);
  font-size: 1.25rem;
  color: var(--moji);
}
.zoom-botan {
  position: absolute;
  z-index: 6;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.shashin-credit {
  position: absolute;
  z-index: 6;
  max-width: min(28rem, 60vw);
  padding: 0.15rem 0.6rem;
  font-size: 0.75rem;
  line-height: 1.5;
  color: #d6dee8;
  background: rgba(12, 21, 36, 0.6);
  border-radius: 4px;
}

.hint-penalty {
  font-family: var(--dai-f);
  font-weight: 400;
  color: var(--enji-akarui);
}

/*ヒントの札*/
.hint-panel {
  position: fixed;
  z-index: 15;
  overflow-y: auto;
  padding: 1rem 1.1rem 1.1rem;
  background: rgba(20, 34, 56, 0.95);
  border: 1px solid var(--sen);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.paneru-atama {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.35rem;
}
.hint-midashi {
  font-size: 1.125rem;
  color: var(--kin);
}
.hint-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.btn-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding: 0.4rem 1rem;
  font: inherit;
  font-size: 0.9375rem;
  line-height: 1.4;
  text-align: left;
  color: var(--moji);
  background: var(--ai2);
  border: 1px solid var(--sen-koi);
  border-radius: 10px;
  cursor: pointer;
}
.btn-hint:hover {
  border-color: var(--kin);
}
.hint-nedan {
  font-weight: 700;
  color: var(--enji-akarui);
  white-space: nowrap;
}
.btn-hint[aria-disabled="true"] {
  color: var(--moji-usui);
  background: transparent;
  border-style: dashed;
  border-color: var(--sen);
  cursor: default;
}
.btn-hint[aria-disabled="true"] .hint-nedan {
  color: var(--moji-usui);
  font-weight: 400;
}
.hint-list {
  margin: 0.5rem 0 0.25rem;
  padding: 0;
  list-style: none;
}
.hint-list:empty {
  display: none;
}
.hint-list li {
  margin-bottom: 0.5rem;
  padding: 0.6rem 0.85rem;
  font-size: 0.9375rem;
  line-height: 1.7;
  background: var(--ai2);
  border-left: 3px solid var(--kin);
  border-radius: 0 8px 8px 0;
}
.hint-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--kin);
}
.hint-chuu {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.8125rem;
  color: var(--moji-usui);
}
.hint-photos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}
.hint-photos img {
  width: 100%;
  border-radius: 6px;
}

/*地図の札*/
.chizu-panel {
  position: fixed;
  z-index: 16;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.chizu-waku {
  position: relative;
}
.chizu {
  height: 300px;
  background: #dde5e7;
  isolation: isolate;
}
.chizu.leaflet-container {
  font-family: var(--moji-f);
}
#map {
  cursor: crosshair;
}
.chizu:focus-visible {
  outline: 3px solid var(--mizu);
  outline-offset: 2px;
}
/*キーボードで操作している時だけ, 地図の真ん中に照準を出す*/
.juuji,
.key-tip {
  display: none;
}
.juuji {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 2;
  width: 2.25rem;
  height: 2.25rem;
  margin: -1.125rem 0 0 -1.125rem;
  pointer-events: none;
  background:
    linear-gradient(#14283f, #14283f) center / 2px 100% no-repeat,
    linear-gradient(#14283f, #14283f) center / 100% 2px no-repeat;
  filter: drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff);
}
.key-tip {
  position: absolute;
  left: 0.5rem;
  right: 0.5rem;
  bottom: 1.75rem;
  z-index: 2;
  padding: 0.4rem 0.7rem;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--moji);
  background: rgba(12, 21, 36, 0.9);
  border-radius: 6px;
  pointer-events: none;
}
.chizu-waku:has(#map:focus-visible) .juuji,
.chizu-waku:has(#map:focus-visible) .key-tip {
  display: block;
}
.kettei-obi {
  display: flex;
  gap: 0.6rem;
}
.btn-decide {
  flex: 1;
}

/*問題の始まりの札. 一瞬だけ出て消える*/
.round-fuda {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(12, 21, 36, 0.78), rgba(12, 21, 36, 0.2) 70%);
}
.round-fuda.miseru {
  display: flex;
  animation: round-fuda 1.3s ease-out forwards;
}
.round-bangou {
  font-family: var(--dai-f);
  font-size: clamp(3rem, 12vw, 5.5rem);
  line-height: 1;
  color: var(--kin);
  text-shadow: 0 4px 30px rgba(0, 0, 0, 0.6);
}
.round-toi {
  margin-top: 0.75rem;
  font-family: var(--dai-f);
  font-size: clamp(1.125rem, 4vw, 1.5rem);
}
@keyframes round-fuda {
  0% { opacity: 0; transform: scale(1.08); }
  18% { opacity: 1; transform: scale(1); }
  70% { opacity: 1; }
  100% { opacity: 0; }
}

/*地図の印*/
.maaku {
  background: none;
  border: none;
}
.maaku svg {
  display: block;
  overflow: visible;
}
.kyori-fuda.leaflet-tooltip {
  padding: 0.15rem 0.55rem;
  font-family: var(--dai-f);
  font-size: 0.875rem;
  color: var(--yoru);
  background: var(--kin);
  border: none;
  border-radius: 999px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}
.kyori-fuda.leaflet-tooltip::before {
  display: none;
}

/*---- ③結果と④最終結果 ----*/
.kekka-chizu-waku {
  position: relative;
}
.kekka-chizu-waku .chizu {
  height: 52vh;
  min-height: 16rem;
}
.hanrei {
  position: absolute;
  left: 0.6rem;
  top: 0.6rem;
  z-index: 3;
  display: flex;
  gap: 0.25rem 0.9rem;
  margin: 0;
  padding: 0.3rem 0.75rem;
  list-style: none;
  font-size: 0.8125rem;
  color: #14283f;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 999px;
}
.hanrei li {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.hanrei svg {
  width: 0.85rem;
  height: 1.2rem;
}

/*得点の札. 地図の下端に少し重ねる*/
.kekka-fuda {
  position: relative;
  z-index: 5;
  max-width: 48rem;
  margin: -1.5rem auto 0;
  padding: 1.25rem 1.25rem 0;
  background: var(--ai);
  border: 1px solid var(--sen);
  border-bottom: none;
  border-radius: 18px 18px 0 0;
  box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.35);
}
.kekka-ue {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.kekka-midashi {
  font-size: 1.125rem;
  color: var(--moji-usui);
}
.hyouka,
.shougou {
  padding: 0.2rem 0.9rem;
  font-family: var(--dai-f);
  font-size: 1rem;
  color: var(--yoru);
  background: var(--kin);
  border-radius: 999px;
  white-space: nowrap;
}
.hyouka.mazumazu {
  color: var(--kin);
  background: transparent;
  box-shadow: inset 0 0 0 2px var(--kin);
}
.hyouka.tooi {
  color: var(--moji-usui);
  background: transparent;
  box-shadow: inset 0 0 0 2px var(--sen-koi);
}
.shougou:empty {
  display: none;
}
.tokuten-ookii {
  margin-top: 0.35rem;
  font-family: var(--dai-f);
  font-size: clamp(3.25rem, 13vw, 4.75rem);
  line-height: 1.05;
  color: var(--kin);
  font-variant-numeric: tabular-nums;
}
.tokuten-ookii .ten {
  margin-left: 0.2em;
  font-size: 1.25rem;
  color: var(--moji);
}

/*得点の棒. 金が取れた点, 斜線がヒントで引かれた点*/
.tokuten-bou {
  display: flex;
  height: 0.875rem;
  margin-top: 0.6rem;
  overflow: hidden;
  background: #0a1220;
  border: 1px solid var(--sen);
  border-radius: 999px;
}
.bou-tokuten {
  width: 0;
  background: linear-gradient(90deg, var(--kin-koi), var(--kin) 70%, #f6e3a1);
  border-radius: 999px;
  transition: width 0.7s cubic-bezier(0.2, 0.7, 0.3, 1);
}
.bou-genten {
  width: 0;
  background: repeating-linear-gradient(-45deg, var(--enji-akarui) 0 3px, transparent 3px 7px);
  opacity: 0.8;
}
.distance {
  margin-top: 0.75rem;
  font-size: 1.125rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.distance + .hosoku {
  margin-top: 0.15rem;
  font-variant-numeric: tabular-nums;
}

.kaisetsu {
  margin-top: 1.5rem;
  padding-top: 1.1rem;
  border-top: 1px solid var(--sen);
}
.kaisetsu-mei {
  font-size: 1.625rem;
  color: var(--kin);
  margin-bottom: 0.4rem;
}
.kaisetsu p {
  max-width: 40em;
}
.kaisetsu .credit {
  margin-top: 0.6rem;
}

.tsugi-obi {
  position: sticky;
  bottom: 0;
  z-index: 5;
  margin: 1.25rem -1.25rem 0;
  padding: 0.85rem 1.25rem calc(0.85rem + env(safe-area-inset-bottom));
  background: var(--ai);
  border-top: 1px solid var(--sen);
}
.tsugi-obi .btn-shu {
  width: 100%;
  min-height: 3.5rem;
  font-size: 1.25rem;
}

.final-comment {
  margin-top: 0.85rem;
  font-size: 1.0625rem;
}
.ittemi {
  margin-top: 2rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--sen);
}
.ittemi h2 {
  font-size: 1.25rem;
  color: var(--kin);
  margin-bottom: 0.35rem;
}
.ichiran {
  width: 100%;
  margin-top: 1rem;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
.ichiran th,
.ichiran td {
  padding: 0.65rem 0.45rem;
  text-align: left;
  vertical-align: middle;
  border-bottom: 1px solid var(--sen);
}
.ichiran thead th {
  font-size: 0.8125rem;
  font-weight: 400;
  color: var(--moji-usui);
  border-bottom: 1px solid var(--sen-koi);
}
.ichiran .bangou {
  font-family: var(--dai-f);
  color: var(--kin);
  white-space: nowrap;
}
.ichiran .mei {
  font-weight: 700;
}
.ichiran .tokuten {
  font-family: var(--dai-f);
}
.ichiran .link {
  text-align: right;
}
.ichiran .link a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  white-space: nowrap;
}
.saishu-botan {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 2rem 0 0;
  padding-bottom: calc(2rem + env(safe-area-inset-bottom));
}
.saishu-botan button {
  flex: 1 1 14rem;
}

/*---- スマホ（狭い画面） ----*/
@media (max-width: 899px) {
  /*出題中は屋号を隠して, 札を広く取る*/
  body[data-gamen="gamen-game"] .obi-mei,
  body[data-gamen="gamen-kekka"] .obi-mei,
  body[data-gamen="gamen-saishu"] .obi-mei {
    display: none;
  }
  .suiro {
    display: none;
  }
  .shinkou {
    margin-left: 0;
  }

  .zoom-botan {
    right: 0.75rem;
    bottom: calc(5.5rem + env(safe-area-inset-bottom));
  }
  .shashin-credit {
    left: 0.75rem;
    bottom: calc(5.75rem + env(safe-area-inset-bottom));
  }
  /*下の操作帯. ヒントと地図を開くボタン*/
  .game-shita {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10;
    display: flex;
    gap: 0.6rem;
    padding: 0.75rem 0.75rem calc(0.75rem + env(safe-area-inset-bottom));
    background: linear-gradient(rgba(12, 21, 36, 0), rgba(12, 21, 36, 0.9) 40%);
  }
  .btn-chizu-hiraku {
    flex: 1;
    min-height: 3.25rem;
    font-size: 1.125rem;
  }
  .btn-chizu-hiraku svg {
    width: 1rem;
    height: 1.4rem;
  }
  .btn-hint-hiraku {
    min-height: 3.25rem;
  }

  /*札は下から出る. 閉じている間は読み上げにも出さない*/
  .hint-panel,
  .chizu-panel {
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 18px 18px 0 0;
    transform: translateY(105%);
    visibility: hidden;
    transition: transform 0.25s ease-out, height 0.25s ease-out, visibility 0s linear 0.25s;
  }
  .hint-panel.hiraita,
  .chizu-panel.hiraita {
    transform: translateY(0);
    visibility: visible;
    transition: transform 0.25s ease-out, height 0.25s ease-out;
  }
  /*ヒントは下の操作帯の上に出す. 帯の「地図を開く」をすぐ押せるように*/
  .hint-panel {
    left: 0.5rem;
    right: 0.5rem;
    bottom: calc(4.75rem + env(safe-area-inset-bottom));
    max-height: 62dvh;
    border-radius: 16px;
    transform: translateY(calc(100% + 6rem));
    box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.4);
  }
  /*地図を開いたら画面を上下に分ける. 上が写真, 下が地図*/
  .gamen-game {
    --fuda-takasa: 55dvh;
  }
  .gamen-game.chizu-ookii {
    --fuda-takasa: 74dvh;
  }
  .shashin-butai {
    transition: top 0.25s ease-out, bottom 0.25s ease-out;
  }
  .chizu-hiraita .shashin-butai {
    top: var(--obi-takasa);
    bottom: var(--fuda-takasa);
  }
  .chizu-hiraita .zoom-botan {
    flex-direction: row;
    bottom: calc(var(--fuda-takasa) + 0.6rem);
  }
  .chizu-hiraita .shashin-credit {
    top: calc(var(--obi-takasa) + 0.5rem);
    bottom: auto;
    max-width: calc(100vw - 1.5rem);
  }
  /*地図を開いている間もヒントを押せるように, ボタンは写真の枠の左下に移す*/
  .chizu-hiraita .btn-hint-hiraku {
    position: fixed;
    left: 0.75rem;
    bottom: calc(var(--fuda-takasa) + 0.6rem);
  }
  /*開いたヒントは写真の枠の下側に重ねて出す. 地図と同時に読める*/
  .chizu-hiraita .hint-panel {
    left: 0.5rem;
    right: 0.5rem;
    bottom: calc(var(--fuda-takasa) + 0.5rem);
    max-height: calc((100dvh - var(--fuda-takasa) - var(--obi-takasa)) * 0.72);
    padding-bottom: 1rem;
    transform: translateY(1rem);
    opacity: 0;
    transition: transform 0.2s ease-out, opacity 0.2s, bottom 0.25s ease-out, visibility 0s linear 0.2s;
  }
  .chizu-hiraita .hint-panel.hiraita {
    transform: none;
    opacity: 1;
    transition: transform 0.2s ease-out, opacity 0.2s, bottom 0.25s ease-out;
  }
  /*地図を開いている間は「地図を開く」は要らない. 地図を大きくした時は出典を隠して写真を広く見せる*/
  .chizu-hiraita .btn-chizu-hiraku,
  .chizu-ookii.chizu-hiraita .shashin-credit {
    display: none;
  }
  .btn-chizu-ookisa {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    z-index: 3;
    min-height: 2.5rem;
    font-size: 0.875rem;
  }
  .chizu-panel {
    height: var(--fuda-takasa);
    padding: 0.75rem 0.75rem calc(0.75rem + env(safe-area-inset-bottom));
    background: var(--ai);
    border: 1px solid var(--sen);
    box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.45);
  }
  .chizu-panel .chizu-waku {
    flex: 1;
    min-height: 0;
  }
  #map {
    height: 100%;
    border-radius: 12px;
  }
  .kettei-obi .btn-shu,
  .kettei-obi .btn-fuku {
    min-height: 3.25rem;
    padding: 0.5rem 1rem;
    font-size: 1rem;
  }
  .kettei-obi .btn-fuku {
    flex: none;
  }

  .ichiran thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  .ichiran tr {
    display: grid;
    grid-template-columns: 3.25rem repeat(4, minmax(0, 1fr));
    grid-template-areas:
      "b m m m m"
      "b t z h j"
      "b l l l l";
    column-gap: 0.5rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--sen);
  }
  .ichiran td {
    padding: 0;
    border: none;
  }
  .ichiran .bangou { grid-area: b; }
  .ichiran .mei { grid-area: m; }
  .ichiran .tokuten { grid-area: t; }
  .ichiran .zure { grid-area: z; }
  .ichiran .hint { grid-area: h; }
  .ichiran .jikan { grid-area: j; }
  .ichiran .link { grid-area: l; text-align: left; }
  .ichiran td[data-label]::before {
    content: attr(data-label);
    display: block;
    font-family: var(--moji-f);
    font-size: 0.75rem;
    color: var(--moji-usui);
  }
}

/*横向きのスマホは左右に分ける. 左が写真, 右が地図*/
@media (max-width: 899px) and (orientation: landscape) and (max-height: 560px) {
  .gamen-game {
    --fuda-haba: 52vw;
  }
  .chizu-hiraita .shashin-butai {
    bottom: 0;
    right: var(--fuda-haba);
  }
  .chizu-hiraita .zoom-botan {
    bottom: 0.75rem;
    right: calc(var(--fuda-haba) + 0.75rem);
  }
  .chizu-hiraita .shashin-credit {
    top: calc(var(--obi-takasa) + 0.5rem);
    bottom: auto;
    max-width: calc(48vw - 2rem);
  }
  .chizu-hiraita .game-shita {
    right: var(--fuda-haba);
    background: none;
  }
  .chizu-hiraita .btn-hint-hiraku {
    bottom: calc(0.75rem + env(safe-area-inset-bottom));
  }
  .chizu-hiraita .hint-panel {
    top: calc(var(--obi-takasa) + 0.5rem);
    right: calc(var(--fuda-haba) + 0.5rem);
    bottom: 0.5rem;
    max-height: none;
  }
  .chizu-panel {
    top: var(--obi-takasa);
    bottom: 0;
    left: auto;
    width: var(--fuda-haba);
    height: auto;
    border-radius: 16px 0 0 0;
    transform: translateX(105%);
  }
  .chizu-panel.hiraita {
    transform: translateX(0);
  }
  .btn-chizu-ookisa {
    display: none;
  }
}

@media (max-width: 400px) {
  /*狭い画面では「地図を閉じる」を「閉じる」にする（読み上げは元のまま）*/
  .semai-kakusu {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .obi {
    gap: 0.4rem;
    padding: 0.5rem 0.6rem;
  }
  .hud-fuda {
    min-width: 0;
    padding: 0.2rem 0.6rem 0.3rem;
  }
  .oto-namae {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .btn-oto {
    padding: 0 0.6rem;
  }
}

/*---- PC（広い画面） ----*/
@media (min-width: 640px) {
  .shikumi {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 900px) {
  .obi {
    position: sticky;
    top: 0;
  }
  .hero {
    align-items: center;
    padding-left: max(1.25rem, calc(50% - 36rem));
  }
  .hero-e {
    inset: 0 0 0 52%;
    width: auto;
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%);
    mask-image: linear-gradient(90deg, transparent, #000 8%);
  }
  /*下の説明も題字と同じ左端にそろえる*/
  .top-shita {
    padding-left: max(1.25rem, calc(50% - 36rem));
    padding-right: max(1.25rem, calc(50% - 36rem));
  }
  .top-setsu {
    margin: 0;
  }
  .hero .lead {
    max-width: 28em;
  }
  .zoom-botan {
    left: 1.25rem;
    bottom: 3.25rem;
  }
  .shashin-credit {
    left: 1.25rem;
    bottom: 1rem;
  }
  /*PCではヒントは左上, 地図は右下の小窓*/
  .btn-hint-hiraku {
    position: absolute;
    z-index: 14;
    top: calc(var(--obi-takasa) + 0.75rem);
    left: 1.25rem;
  }
  .btn-chizu-hiraku,
  .btn-chizu-tojiru,
  .btn-chizu-ookisa,
  #btn-hint-tojiru {
    display: none;
  }
  .hint-panel {
    top: calc(var(--obi-takasa) + 4rem);
    left: 1.25rem;
    width: 22rem;
    max-height: calc(100vh - var(--obi-takasa) - 6rem);
    border-radius: 14px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  }
  .hint-panel:not(.hiraita) {
    display: none;
  }

  /*右下の小窓. マウスを乗せるかフォーカスが入ると大きくなる*/
  .chizu-panel {
    right: 1.25rem;
    bottom: 1.25rem;
    width: 20rem;
    transition: width 0.15s ease-out;
  }
  .chizu-panel .chizu {
    height: 13.5rem;
    border-radius: 10px;
    opacity: 0.82;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
    transition: height 0.15s ease-out, opacity 0.15s;
  }
  .chizu-panel:hover,
  .chizu-panel:focus-within {
    width: min(36rem, 46vw);
  }
  .chizu-panel:hover .chizu,
  .chizu-panel:focus-within .chizu {
    height: min(26rem, calc(100vh - var(--obi-takasa) - 8rem));
    opacity: 1;
  }
  .btn-decide {
    min-height: 3.25rem;
  }

  .kekka-chizu-waku .chizu {
    height: 62vh;
  }
  .kekka-fuda {
    margin-top: -2.5rem;
    padding: 1.5rem 2rem 0;
  }
  .tsugi-obi {
    margin: 1.5rem -2rem 0;
    padding: 1rem 2rem 1.25rem;
  }
}

/*---- 現地で探す（GPS） ----*/
/*モードで出すものを切り替える. 地図で当てる時だけ＝chizu-nomi, 現地の時だけ＝gps-nomi*/
.gps-nomi,
.btn-gps-modoru,
.gps-fuda {
  display: none;
}
body[data-mode="gps"] .chizu-nomi,
body[data-mode="gps"] #shinkou {
  display: none !important;
}
body[data-mode="gps"] .gps-joutai {
  display: block;
}
body[data-mode="gps"] .btn-akirameru,
body[data-mode="gps"] .btn-genzaichi {
  display: inline-flex;
}
body[data-mode="gps"] .hanrei .gps-nomi {
  display: inline;
}
body[data-mode="gps"][data-gamen="gamen-game"] .btn-gps-modoru,
body[data-mode="gps"][data-gamen="gamen-kekka"] .btn-gps-modoru {
  display: inline-flex;
}
body[data-mode="gps"][data-gamen="gamen-game"] .gps-fuda,
body[data-mode="gps"][data-gamen="gamen-gps-ichiran"] .gps-fuda {
  display: flex;
}
.gps-fuda strong {
  font-size: 1rem;
  white-space: nowrap;
}
/*探している間の状態. 写真の上でも読めるように札にする*/
.gps-joutai {
  padding: 0.45rem 0.85rem;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--moji);
  background: var(--hud);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
}
.kettei-obi .btn-akirameru {
  flex: 1;
}
.btn-genzaichi {
  position: absolute;
  left: 0.5rem;
  bottom: 1.75rem;
  z-index: 3;
  min-height: 2.5rem;
  font-size: 0.875rem;
}
.result-link {
  margin-top: 0.6rem;
  font-weight: 700;
}
.result-link a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
}

/*注意の画面と一覧の画面*/
.gps-naka {
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1.25rem calc(4rem + env(safe-area-inset-bottom));
}
.gps-naka-hiroi {
  max-width: 64rem;
}
.gps-midashi {
  font-size: clamp(1.75rem, 6vw, 2.5rem);
  margin-bottom: 0.75rem;
}
.gps-chuui-midashi {
  margin-top: 1.75rem;
  font-size: 1.25rem;
  color: var(--kin);
}
.gps-list {
  margin: 1rem 0;
  padding: 0;
  list-style: none;
}
.gps-list li {
  position: relative;
  margin-bottom: 0.5rem;
  padding: 0.55rem 0.9rem 0.55rem 1.1rem;
  background: var(--ai);
  border-left: 3px solid var(--kin);
  border-radius: 0 8px 8px 0;
}
/*注意は減点と同じ色で目立たせる*/
.gps-chuui li {
  border-left-color: var(--enji-akarui);
}
.gps-error {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  color: var(--moji);
  background: rgba(255, 143, 155, 0.12);
  border: 1px solid var(--enji-akarui);
  border-radius: 8px;
}
.gps-botan {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
.gps-botan button {
  flex: 1 1 14rem;
}
.gps-matome {
  margin-bottom: 1rem;
  font-family: var(--dai-f);
  font-size: 1.125rem;
  color: var(--kin);
}
.gps-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(9.5rem, 100%), 1fr));
  gap: 0.75rem;
}
.gps-card {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  font: inherit;
  text-align: left;
  color: var(--moji);
  background: var(--ai);
  border: 1px solid var(--sen);
  border-radius: 12px;
  cursor: pointer;
}
.gps-card:hover {
  border-color: var(--kin);
}
.gps-card-e {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 3 / 2;
  font-size: 0.8125rem;
  color: var(--moji-usui);
  background: var(--ai2);
}
.gps-card-e img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gps-card-mei {
  padding: 0.5rem 0.75rem 0;
  font-family: var(--dai-f);
}
.gps-card-joutai {
  padding: 0 0.75rem 0.65rem;
  font-size: 0.8125rem;
  color: var(--moji-usui);
}
/*見つけた用水は金の縁と金の字*/
.gps-card.sumi {
  border-color: var(--kin);
}
.gps-card.sumi .gps-card-joutai {
  font-weight: 700;
  color: var(--kin);
}

/*動きを減らす設定の人には, 数え上げや線の演出, 問題の札を出さない（script.js でも止めている）*/
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
  .round-fuda.miseru {
    display: none;
  }
}