// lfs_liveness — 23강 p.18~19: cleaner 가 segment 안의 data 블록 하나가 live 인지 dead 인지 가리는 4 단계.
// ① segment summary(SS)에서 (inode 번호 N, 블록 번호 T) → ② 메모리의 imap 에서 N 의 inode 주소 → ③ 그 inode 의 T 번째 포인터
// → ④ 포인터가 지금 검사하는 주소와 같으면 live, 다르면 dead.
// 예제: p18 = 슬라이드 그대로, append·overwrite = p.16 두 그림 뒤의 상태, p6 = p.6 segment 의 D[j,2].
(function (global) {
  "use strict";
  global.SIMS = global.SIMS || {};

  // cells: 디스크 칸. ss: segment summary 칸(seg 번호), a: 주소 번호, ptr: inode 칸의 포인터 표
  var SC = {
    p18: {
      label: "p.18 슬라이드 (A0 의 D)",
      cells: [
        { ss: ["A0:(k,0)"] }, { a: 0, lab: "D", kind: "d" }, { a: 1, lab: "I[k]", kind: "i", ptr: { k: ["A0"] }, sub: "blk[0]:A0" },
        { a: 2, lab: "imap", kind: "m", sub: "map[k]:A1" }
      ],
      imap: { k: "A1" }, check: 0, N: "k", T: 0
    },
    append: {
      label: "p.16 덧붙인 뒤 A0 검사",
      cells: [
        { ss: ["A0:(k,0)"] }, { a: 0, lab: "D0", kind: "d" }, { a: 1, lab: "I[k]", kind: "i", sub: "blk[0]:A0", old: true },
        { a: 2, lab: "imap", kind: "m", sub: "map[k]:A1", old: true },
        { ss: ["A4:(k,1)"] }, { a: 4, lab: "D1", kind: "d" }, { a: 5, lab: "I[k]", kind: "i", ptr: { k: ["A0", "A4"] }, sub: "A0 / A4" },
        { a: 6, lab: "imap", kind: "m", sub: "map[k]:A5" }
      ],
      imap: { k: "A5" }, check: 0, N: "k", T: 0
    },
    overwrite: {
      label: "p.16 덮어쓴 뒤 A0 검사",
      cells: [
        { ss: ["A0:(k,0)"] }, { a: 0, lab: "D0", kind: "d" }, { a: 1, lab: "I[k]", kind: "i", sub: "blk[0]:A0", old: true },
        { a: 2, lab: "imap", kind: "m", sub: "map[k]:A1", old: true },
        { ss: ["A4:(k,0)"] }, { a: 4, lab: "D0", kind: "d", sub: "새 내용" }, { a: 5, lab: "I[k]", kind: "i", ptr: { k: ["A4"] }, sub: "blk[0]:A4" },
        { a: 6, lab: "imap", kind: "m", sub: "map[k]:A5" }
      ],
      imap: { k: "A5" }, check: 0, N: "k", T: 0
    },
    p6: {
      label: "p.6 segment 의 D[j,2] (A2)",
      cells: [
        { ss: ["A0:(j,0)", "A1:(j,1)", "A2:(j,2)", "A3:(j,3)", "A5:(k,0)"] },
        { a: 0, lab: "D[j,0]", kind: "d" }, { a: 1, lab: "D[j,1]", kind: "d" }, { a: 2, lab: "D[j,2]", kind: "d" }, { a: 3, lab: "D[j,3]", kind: "d" },
        { a: 4, lab: "I[j]", kind: "i", ptr: { j: ["A0", "A1", "A2", "A3"] }, sub: "A0~A3" },
        { a: 5, lab: "D[k,0]", kind: "d" }, { a: 6, lab: "I[k]", kind: "i", sub: "blk[0]:A5" }, { a: 7, lab: "imap", kind: "m", sub: "j:A4 k:A6" }
      ],
      imap: { j: "A4", k: "A6" }, check: 2, N: "j", T: 2
    }
  };

  var CW = 42;
  function rect(x, y, w, h, fill, stroke, sw) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (sw || 1) + '"/>';
  }
  function t(x, y, s, fs, fill, bold, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + fs + '" fill="' + (fill || "#222") + '" text-anchor="' + (anchor || "middle") + '"' + (bold ? ' font-weight="700"' : '') + '>' + s + '</text>';
  }

  // hl: { ss: 칸 index, inode: 칸 index, target: 칸 index, imap: bool, verdict: "live"|"dead"|null }
  function draw(sc, hl, cap, msg, ok) {
    var s = '<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg">';
    s += t(4, 14, cap, 12, "#3b2f4a", true, "start");
    // 메모리 imap
    s += t(4, 36, "imap (메모리에 캐시)", 10, "#555", false, "start");
    var keys = Object.keys(sc.imap);
    keys.forEach(function (k, i) {
      var x = 120 + i * 90, on = hl.imap && k === sc.N;
      s += rect(x, 24, 84, 20, on ? "#fdeec2" : "#efe9f6", on ? "#e09a40" : "#3b2f4a", on ? 2 : 1);
      s += t(x + 42, 38, "map[" + k + "] = " + sc.imap[k], 10, "#222", on);
    });
    // 디스크 칸
    var n = sc.cells.length, cw = Math.min(CW, Math.floor(392 / n)), x0 = 4;
    sc.cells.forEach(function (c, i) {
      var x = x0 + i * cw, w = cw - 2, y = 92;
      var fill = c.ss ? "#e8f1e1" : c.kind === "d" ? "#d9d9d9" : c.kind === "m" ? "#efe9f6" : "#fff";
      var stroke = "#666", sw = 1;
      if (hl.ss === i || hl.inode === i) { stroke = "#e09a40"; sw = 2.4; }
      if (hl.target === i) { stroke = "#1d65b3"; sw = 2.4; }
      if (hl.target === i && hl.verdict) { fill = hl.verdict === "live" ? "#cdefd2" : "#ffd9d9"; stroke = hl.verdict === "live" ? "#1d6b2a" : "#d6465f"; }
      s += rect(x, y, w, 40, fill, stroke, sw);
      if (c.ss) {
        s += t(x + w / 2, y + 16, "SS", 10, "#1d6b2a", true);
        s += t(x + w / 2, y + 30, c.ss.length > 1 ? c.ss.length + "항목" : c.ss[0].split(":")[1], 8, "#1d6b2a");
      } else {
        s += t(x + w / 2, y + 25, c.lab, cw < 42 ? 9 : 10, c.old ? "#999" : "#222", true);
        if (c.sub) s += t(x + w / 2, y - 4, c.sub, 7, "#555");
        s += t(x + w / 2, y + 52, "A" + c.a, 9, "#777");
      }
    });
    // SS 내용 펼치기
    if (hl.ss !== undefined && hl.ss !== null) {
      var ssc = sc.cells[hl.ss];
      s += t(4, 166, "SS 내용:", 10, "#1d6b2a", true, "start");
      ssc.ss.forEach(function (e, i) {
        var on = e.indexOf("A" + sc.check + ":") === 0;
        s += t(56 + i * 66, 166, e, 10, on ? "#d6465f" : "#555", on, "start");
      });
    }
    // inode 내용
    if (hl.inode !== undefined && hl.inode !== null) {
      var ic = sc.cells[hl.inode], ptr = ic.ptr[sc.N];
      s += t(4, 186, "inode " + sc.N + " (A" + ic.a + "):", 10, "#8a6000", true, "start");
      ptr.forEach(function (p, i) {
        var on = i === sc.T;
        s += t(104 + i * 62, 186, "blk[" + i + "]:" + p, 10, on ? "#d6465f" : "#555", on, "start");
      });
    }
    if (msg) s += t(4, 214, msg, 11, ok === false ? "#d6465f" : ok ? "#1d6b2a" : "#3b2f4a", true, "start");
    s += '</svg>';
    return s;
  }

  SIMS["lfs_liveness"] = {
    title: "블록이 live 인가 dead 인가: segment summary 4 단계 (23강 p.18~19)",
    desc: "SS → imap → inode → 포인터 비교. 같은 A0 이 덧붙인 뒤엔 live, 덮어쓴 뒤엔 dead 가 된다.",
    options: [
      { key: "scenario", label: "예제", values: Object.keys(SC).map(function (k) { return { value: k, label: SC[k].label }; }) }
    ],
    build: function (opts) {
      var sc = SC[opts.scenario] || SC.p18;
      var A = "A" + sc.check;
      var idx = { target: -1, ss: -1, inode: -1 };
      sc.cells.forEach(function (c, i) {
        if (c.a === sc.check && !c.ss) idx.target = i;
        if (c.ss && c.ss.some(function (e) { return e.indexOf(A + ":") === 0; })) idx.ss = i;
        if (!c.ss && "A" + c.a === sc.imap[sc.N]) idx.inode = i;
      });
      var inodeCell = sc.cells[idx.inode];
      var p = inodeCell.ptr[sc.N][sc.T];
      var live = p === A;
      var panels = [{ id: "gc", title: "liveness 검사 (p.19)", lang: "c", lines: [
        "(N, T) = SS[A];          // 1. segment summary",
        "addr = imap[N];          // 2. 메모리의 imap",
        "p = read(addr)->blk[T];  // 3. 최신 inode",
        "live = (p == A);         // 4. 같으면 live"
      ] }];
      var vars = [
        { name: "A", group: "검사" }, { name: "N", group: "SS" }, { name: "T", group: "SS" },
        { name: "imap[N]", group: "imap" }, { name: "blk[T]", group: "inode" }, { name: "판정", group: "결과" }
      ];
      var v = { A: A, N: "?", T: "?", "imap[N]": "?", "blk[T]": "?", "판정": "?" };
      function snap(o) { for (var k in o) v[k] = o[k]; var r = {}; for (var k2 in v) r[k2] = v[k2]; return r; }
      var steps = [];
      steps.push({ desc: "cleaner 가 " + A + " 의 블록을 살릴지 정한다", pc: { gc: null }, vars: snap({}),
        svg: draw(sc, { target: idx.target }, A + " 의 블록은 아직 쓰이나?", "파란 칸을 검사한다") });
      steps.push({ desc: "SS 에서 " + A + " 항목: inode " + sc.N + " 의 " + sc.T + " 번째 블록", pc: { gc: 1 }, vars: snap({ N: sc.N, T: String(sc.T) }),
        svg: draw(sc, { target: idx.target, ss: idx.ss }, "1. SS[" + A + "] = (" + sc.N + "," + sc.T + ")", "segment 머리의 SS 를 읽는다") });
      steps.push({ desc: "메모리의 imap 에서 inode " + sc.N + " 의 위치 " + sc.imap[sc.N], pc: { gc: 2 }, vars: snap({ "imap[N]": sc.imap[sc.N] }),
        svg: draw(sc, { target: idx.target, ss: idx.ss, imap: true }, "2. imap[" + sc.N + "] = " + sc.imap[sc.N], "imap 은 메모리에 있어 디스크 I/O 가 없다") });
      steps.push({ desc: sc.imap[sc.N] + " 의 inode 를 읽어 blk[" + sc.T + "] 를 본다: " + p, pc: { gc: 3 }, vars: snap({ "blk[T]": p }),
        svg: draw(sc, { target: idx.target, ss: idx.ss, imap: true, inode: idx.inode }, "3. 최신 inode 의 blk[" + sc.T + "] = " + p, "inode 는 디스크에서 읽는다") });
      steps.push({ desc: live ? p + " == " + A + " → live. 새 segment 로 옮긴다" : p + " ≠ " + A + " → dead. 버린다", pc: { gc: 4 },
        vars: snap({ "판정": live ? "live" : "dead" }),
        svg: draw(sc, { target: idx.target, ss: idx.ss, imap: true, inode: idx.inode, verdict: live ? "live" : "dead" },
          "4. " + p + (live ? " == " : " ≠ ") + A + " → " + (live ? "live" : "dead"),
          live ? "최신 inode 가 이 칸을 가리킨다: 살린다" : "최신 inode 는 다른 칸을 본다: 치운다", live) });
      return { panels: panels, vars: vars, steps: steps };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
