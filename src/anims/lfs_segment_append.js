// ============================================================
// lfs_segment_append — 23강 p.5~6: write buffering 과 segment
//   0 시작 → 1.0~5.8 D[j,0..3], I[j], D[k,0], I[k] 가 write buffer 에 쌓임 → 6.6 한 덩어리로 내려감
//   → 8.0 A0~A6 에 segment → 8.6 inode 포인터 → 9.6 하나씩 쓸 때와 비교 → 12 끝
// ============================================================
window.ANIMS = window.ANIMS || {};
ANIMS["lfs_segment_append"] = {
  title: "write buffer 에 모았다가 segment 하나로 쓴다",
  desc: "[[segment와 write buffering]] 의 p.6 그림을 움직여 본다. 블록 일곱 개가 버퍼에 쌓였다가 A0~A6 에 한 번에 내려간다",
  duration: 12,
  build: function () {
    var D = 12;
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

    var s = '<svg viewBox="0 0 760 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LFS write buffering 과 segment 애니메이션">';
    s += '<defs><marker id="lsa_arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="' + C.k + '"/></marker></defs>';

    // ---- 자막 ----
    var caps = [
      [0, 1.0, "LFS 는 쓰기를 바로 디스크로 보내지 않는다"],
      [1.0, 6.6, "write buffer 에 D[j,0]~D[j,3], I[j], D[k,0], I[k] 가 차례로 쌓인다"],
      [6.6, 8.6, "버퍼가 차면 한 덩어리(segment)로 디스크에 한 번에 쓴다"],
      [8.6, 9.6, "I[j] 는 A0~A3 을, I[k] 는 A5 를 가리킨다 (p.6 그림)"],
      [9.6, 12, "positioning 은 segment 마다 한 번. 블록마다 기다리지 않는다"]
    ];
    caps.forEach(function (c) { s += '<g opacity="0">' + txt(380, 26, c[2], 15, "#222", ' font-weight="700"') + show(c[0], c[1]) + '</g>'; });

    var names = ["D[j,0]", "D[j,1]", "D[j,2]", "D[j,3]", "I[j]", "D[k,0]", "I[k]"];
    var isData = [1, 1, 1, 1, 0, 1, 0];
    var X = names.map(function (n, i) { return 150 + i * 82; });
    var by = 70, dy = 200, W = 76, H = 42;

    // ---- 메모리 ----
    s += txt(20, by + 26, "write buffer", 12, C.mu, ' text-anchor="start"');
    s += txt(20, by + 42, "(메모리)", 11, C.mu, ' text-anchor="start"');
    s += box(140, by - 8, 586, H + 16, "#fafafa", "#ccc");
    var arr = [1.0, 1.8, 2.6, 3.4, 4.2, 5.0, 5.8];
    names.forEach(function (n, i) {
      s += '<g opacity="0">' + box(X[i], by, W, H, isData[i] ? C.oL : "#fff", C.o) + txt(X[i] + W / 2, by + 26, n, 13, "#8a6000", ' font-weight="700"') + show(arr[i], 6.6) + '</g>';
    });
    // 쌓인 개수
    arr.forEach(function (a, i) {
      s += '<g opacity="0">' + txt(733, by - 14, (i + 1) + " / 7", 12, C.o, ' text-anchor="end" font-weight="700"') + show(a, i < 6 ? arr[i + 1] : 6.6) + '</g>';
    });

    // ---- 내려가는 덩어리 ----
    var grp = '';
    names.forEach(function (n, i) { grp += box(X[i], by, W, H, isData[i] ? C.oL : "#fff", C.o) + txt(X[i] + W / 2, by + 26, n, 13, "#8a6000", ' font-weight="700"'); });
    s += '<g opacity="0">' + grp + '<animateTransform attributeName="transform" type="translate" values="0,0;0,' + (dy - by) + '" begin="6.6s" dur="1.4s" fill="freeze"/>' + show(6.6, 8.05) + '</g>';

    // ---- 디스크 ----
    s += txt(20, dy + 26, "disk", 12, C.k, ' text-anchor="start" font-weight="700"');
    s += '<line x1="140" y1="' + dy + '" x2="740" y2="' + dy + '" stroke="#999"/><line x1="140" y1="' + (dy + H) + '" x2="740" y2="' + (dy + H) + '" stroke="#999"/>';
    names.forEach(function (n, i) {
      s += box(X[i], dy, W, H, "#fff", "#ccc", ' stroke-dasharray="4 3"');
      s += txt(X[i] + 4, dy + H + 16, "A" + i, 12, C.mu, ' text-anchor="start"');
      s += '<g opacity="0">' + box(X[i], dy, W, H, isData[i] ? "#d9d9d9" : "#fff", "#555") + txt(X[i] + W / 2, dy + 26, n, 13, "#222", ' font-weight="700"') + appear(8.0) + '</g>';
    });
    // segment 괄호
    s += '<g opacity="0"><path d="M' + X[0] + ',' + (dy + H + 24) + ' L' + X[0] + ',' + (dy + H + 32) + ' L' + (X[6] + W) + ',' + (dy + H + 32) + ' L' + (X[6] + W) + ',' + (dy + H + 24) + '" fill="none" stroke="' + C.a + '" stroke-width="2"/>' +
      txt((X[0] + X[6] + W) / 2, dy + H + 50, "segment: 순차 쓰기 한 번", 13, C.a, ' font-weight="700"') + appear(8.2) + '</g>';
    // inode 포인터 (디스크 위쪽)
    var ptr = '';
    [0, 1, 2, 3].forEach(function (k, i) {
      var y = dy - 10 - i * 7, from = X[4] + 20 + i * 10, to = X[k] + W / 2;
      ptr += '<path d="M' + from + ',' + dy + ' L' + from + ',' + y + ' L' + to + ',' + y + ' L' + to + ',' + (dy - 2) + '" fill="none" stroke="' + C.k + '" stroke-width="1.3" marker-end="url(#lsa_arrow)"/>';
    });
    ptr += '<path d="M' + (X[6] + W / 2) + ',' + dy + ' L' + (X[6] + W / 2) + ',' + (dy - 14) + ' L' + (X[5] + W / 2) + ',' + (dy - 14) + ' L' + (X[5] + W / 2) + ',' + (dy - 2) + '" fill="none" stroke="' + C.k + '" stroke-width="1.3" marker-end="url(#lsa_arrow)"/>';
    s += '<g opacity="0">' + ptr + appear(8.6) + '</g>';

    // ---- 비교 ----
    s += '<g opacity="0">' + box(140, 133, 586, 28, "#fff5f5", C.hw) +
      txt(433, 152, "블록마다 바로 쓰면: 쓸 때마다 위치 맞추기, 다음 블록은 거의 한 바퀴(T_rotate − δ) 기다림", 12, C.hw) + show(9.6, 12) + '</g>';

    // ---- 요점 ----
    s += txt(380, 332, "LFS 는 디스크를 log 로 보고, 모은 블록을 log 끝에 이어 붙인다 (제자리 덮어쓰기 없음)", 12, C.mu);
    s += '</svg>';
    return s;
  }
};
