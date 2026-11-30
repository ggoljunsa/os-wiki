// ============================================================
// lfs_roll_forward — 23강 p.21~23: CR 두 개 + timestamp, 그리고 roll forward
//   0 CR1(TS1…TS1) · CR2(TS2…TS2), log S1~S3 → 1.6 CR1 뒤에도 S4, S5 를 씀
//   → 3.6 CR2 를 새로 쓰다 crash (머리 TS3, 끝은 TS2) → 6.0 재부팅: CR2 버림, CR1 사용 (Case 1)
//   → 8.0 ❶ CR1 에서 시작 ❷ log 끝 S3 → 9.6 ❸ S4 를 읽어 반영, 다 못 쓴 S5 에서 멈춤 (Case 2) → 14 끝
// ============================================================
window.ANIMS = window.ANIMS || {};
ANIMS["lfs_roll_forward"] = {
  title: "LFS crash recovery — 짝이 맞는 CR 을 고르고 roll forward",
  desc: "[[LFS crash recovery]] 의 두 경우. CR 을 쓰다 죽으면 timestamp 짝이 맞는 CR 을 쓰고, segment 를 쓰다 죽으면 CR 이 적은 log 끝부터 다음 segment 를 따라 읽는다",
  duration: 14,
  build: function () {
    var D = 14;
    var C = { a: "#1d65b3", aL: "#dbe8f7", g: "#2e9e4f", gL: "#dff3e4", o: "#e09a40", oL: "#fdeec2", k: "#3b2f4a", kL: "#efe9f6", hw: "#d6465f", mu: "#777" };
    function box(x, y, w, h, fill, stroke, extra) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"' + (extra || "") + '/>';
    }
    function txt(x, y, s, size, fill, extra) {
      return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 13) + '" fill="' + (fill || "#222") + '"' + (/text-anchor/.test(extra || "") ? "" : ' text-anchor="middle"') + (extra || "") + '>' + s + '</text>';
    }
    function show(from, to) {
      var a = from / D, b = Math.min(1, to / D);
      return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + a.toFixed(4) + ';' + Math.min(a + 0.01, b).toFixed(4) + ';' + b.toFixed(4) + ';' + Math.min(1, b + 0.01).toFixed(4) + ';1" dur="' + D + 's" fill="freeze"/>';
    }
    function appear(from) { return show(from, D); }
    function g(from, to, inner) { return '<g opacity="0">' + inner + show(from, to) + '</g>'; }
    function line(pts, color, dash, w) {
      return '<path d="M' + pts.join(" L") + '" fill="none" stroke="' + color + '" stroke-width="' + (w || 1.6) + '"' + (dash ? ' stroke-dasharray="5 4"' : '') + ' marker-end="url(#lrf_arrow_' + (color === C.hw ? "r" : "k") + ')"/>';
    }

    var s = '<svg viewBox="0 0 760 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LFS crash recovery 애니메이션">';
    s += '<defs><marker id="lrf_arrow_k" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="' + C.k + '"/></marker>' +
      '<marker id="lrf_arrow_r" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="' + C.hw + '"/></marker>' +
      '<pattern id="lrf_hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#d6465f" stroke-width="2"/></pattern></defs>';

    // ---- 자막 ----
    var caps = [
      [0, 1.6, "CR 은 두 개(CR1, CR2). CR1 이 가장 최근 것이고, log 끝(Tail)으로 S3 를 적었다"],
      [1.6, 3.6, "CR 은 30초마다만 쓴다. 그 사이에도 segment S4, S5 가 log 뒤에 붙는다"],
      [3.6, 6.0, "이번엔 CR2 차례: 머리 TS3 → 본문 → 끝 블록을 쓰기 전에 crash"],
      [6.0, 8.0, "Case 1: CR2 는 머리 TS3, 끝 TS2 로 짝이 안 맞는다 → 버리고 CR1 을 쓴다"],
      [8.0, 9.6, "Case 2 roll forward: ❶ CR1 에서 시작 ❷ CR1 이 적은 log 끝 S3 를 찾는다"],
      [9.6, 12.0, "❸ 다음 segment 포인터를 따라 S4 를 읽어 반영한다"],
      [12.0, 14, "다 쓰지 못한 S5 는 반영하지 않는다. CR 뒤에 쓴 S4 까지 살아난다"]
    ];
    caps.forEach(function (c) { s += g(c[0], c[1], txt(380, 26, c[2], 14, "#222", ' font-weight="700"')); });

    // ---- CR 두 개 ----
    function cr(y, name, h1, h2) {
      return box(20, y, 130, 46, "#b9dc8f", "#5b8a2d") + box(24, y + 4, 34, 18, "#7cc6e8", "#2b7fa8") + txt(41, y + 17, h1, 11, "#123", ' font-weight="700"') +
        box(112, y + 24, 34, 18, "#7cc6e8", "#2b7fa8") + txt(129, y + 37, h2, 11, "#123", ' font-weight="700"') +
        txt(85, y + 30, "body", 11, "#2f4d12");
    }
    var y1 = 70, y2 = 200;
    s += txt(20, y1 - 8, "Checkpoint (CR1)", 12, C.k, ' text-anchor="start" font-weight="700"');
    s += cr(y1, "CR1", "TS1", "TS1");
    s += txt(20, y2 - 8, "Checkpoint (CR2)", 12, C.k, ' text-anchor="start" font-weight="700"');
    s += g(0, 3.9, cr(y2, "CR2", "TS2", "TS2"));
    // CR2 를 새로 쓰는 중
    s += g(3.9, 4.6, box(20, y2, 130, 46, "#e3efd4", "#5b8a2d") + box(24, y2 + 4, 34, 18, "#7cc6e8", "#2b7fa8") + txt(41, y2 + 17, "TS3", 11, "#123", ' font-weight="700"') +
      box(112, y2 + 24, 34, 18, "#7cc6e8", "#2b7fa8") + txt(129, y2 + 37, "TS2", 11, "#123", ' font-weight="700"'));
    s += g(4.6, D, cr(y2, "CR2", "TS3", "TS2"));
    // crash 번개
    s += g(5.0, 6.4, txt(160, y2 + 36, "⚡ crash", 16, C.hw, ' text-anchor="start" font-weight="700"'));
    // 판정
    s += g(6.0, D, box(18, y2 - 2, 134, 50, "none", C.hw, ' stroke-width="3"') + txt(85, y2 + 66, "TS3 ≠ TS2 → 버림", 13, C.hw, ' font-weight="700"'));
    s += g(6.6, D, box(18, y1 - 2, 134, 50, "none", C.g, ' stroke-width="3"') + txt(85, y1 + 66, "TS1 = TS1 → 사용", 13, "#1d6b2a", ' font-weight="700"'));

    // ---- segment log ----
    var sy = 120, SX = [210, 320, 430, 540, 650], SN = ["S1 Head", "S2", "S3 Tail", "S4", "S5"];
    SX.forEach(function (x, i) {
      var inner = box(x, sy, 90, 40, "#cfcfcf", "#888") + txt(x + 45, sy + 25, SN[i], 13, "#222", ' font-weight="700"');
      if (i < 3) s += inner;
      else if (i === 3) s += g(1.9, D, inner);
      else s += g(2.7, 5.0, inner);
      if (i > 0) {
        var arrow = line([(SX[i - 1] + 90) + "," + (sy + 20), (x - 2) + "," + (sy + 20)], C.k);
        if (i < 3) s += arrow; else s += g(i === 3 ? 1.9 : 2.7, D, arrow);
      }
    });
    // S5: crash 때 쓰던 중
    s += g(5.0, D, box(SX[4], sy, 90, 40, "url(#lrf_hatch)", C.hw) + box(SX[4] + 18, sy + 10, 54, 20, "#fff", "none") + txt(SX[4] + 45, sy + 25, "S5 ?", 13, C.hw, ' font-weight="700"'));
    s += g(5.0, D, txt(SX[4] + 45, sy + 58, "쓰다 만 segment", 11, C.hw));
    s += txt(SX[1] + 45, sy - 30, "Pointer to the next segment", 11, C.mu);
    s += '<path d="M' + (SX[1] - 10) + ',' + (sy - 24) + ' L' + (SX[1] - 10) + ',' + (sy + 12) + '" stroke="' + C.mu + '" stroke-dasharray="3 3"/>';

    // CR1 포인터: head(→S1), tail(→S3)
    s += line(["150," + (y1 + 13), (SX[0] - 4) + "," + (y1 + 13), (SX[0] - 4) + "," + (sy + 10), (SX[0] - 2) + "," + (sy + 10)], C.k);
    s += line(["150," + (y1 + 33), "185," + (y1 + 33), "185," + (sy + 70), (SX[2] + 45) + "," + (sy + 70), (SX[2] + 45) + "," + (sy + 42)], C.k);
    // CR2 옛 포인터 (점선, S2)
    s += g(0, 3.9, line(["150," + (y2 + 33), (SX[1] + 45) + "," + (y2 + 33), (SX[1] + 45) + "," + (sy + 42)], C.k, true));

    // ---- roll forward ----
    s += g(8.0, D, txt(170, y1 + 4, "❶", 18, C.hw, ' font-weight="700"'));
    s += g(8.6, D, box(SX[2] - 4, sy - 4, 98, 48, "none", C.hw, ' stroke-width="3"') + txt(SX[2] + 45, sy + 92, "❷ log 끝", 13, C.hw, ' font-weight="700"'));
    // 커서
    s += '<g opacity="0"><circle r="9" fill="' + C.hw + '"/><animateMotion path="M' + (SX[2] + 45) + ',' + (sy - 14) + ' L' + (SX[3] + 45) + ',' + (sy - 14) + ' L' + (SX[4] + 45) + ',' + (sy - 14) + '" begin="9.6s" dur="2.4s" fill="freeze"/>' + show(9.6, D) + '</g>';
    s += g(9.6, D, txt(SX[3] + 45, sy - 28, "❸", 18, C.hw, ' font-weight="700"'));
    s += g(10.8, D, box(SX[3], sy, 90, 40, C.gL, C.g) + txt(SX[3] + 45, sy + 25, "S4 반영 ✓", 13, "#1d6b2a", ' font-weight="700"'));
    s += g(12.0, D, txt(SX[4] + 45, sy + 76, "여기서 멈춤", 12, C.hw, ' font-weight="700"'));

    // ---- 아래 설명 줄 ----
    s += g(6.0, D, txt(380, 300, "Case 1 (CR 쓰다 crash): CR 두 개를 번갈아 쓰고, 머리·끝 timestamp 가 같은 최신 CR 만 믿는다", 12, C.k));
    s += g(9.6, D, txt(380, 322, "Case 2 (segment 쓰다 crash): CR 이 30초 전 것이라 그 뒤 segment 를 따라 읽어 되살린다 (roll forward)", 12, C.k));
    s += txt(380, 348, "CR 은 고정 위치 두 칸, log 는 next segment 포인터로 이어진 segment 들", 12, C.mu);
    s += '</svg>';
    return s;
  }
};
