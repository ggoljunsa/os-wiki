// lfs_write_trace — 23강 p.6·p.11~12·p.14·p.16: LFS 는 쓰기를 write buffer 에 모았다가 segment 하나로 디스크 끝에 이어 쓴다.
// 블록이 버퍼에 쌓이는 순서 → segment flush(순차 쓰기 한 번) → imap 청크 → CR 갱신 → 옛 판은 garbage.
// 주소는 슬라이드 그대로(A0, A1, …). 슬라이드에 주소가 안 적힌 칸(p.6 의 I[j]·I[k], p.16 의 새 inode)은 "다음 칸" 으로 채웠다.
(function (global) {
  "use strict";
  global.SIMS = global.SIMS || {};

  // 블록: id(칸 번호 = A 번호), lab(이름), sub(칸 위 작은 글씨), kind: d(data) / i(inode) / m(imap) / x(다른 쓰기)
  var SC = {
    p6: {
      label: "p.6 파일 j·k (segment)",
      init: [],
      ops: [
        { buf: { id: 0, lab: "D[j,0]", kind: "d" }, line: 1, d: "write: D[j,0] 은 버퍼로. 디스크는 아직 그대로" },
        { buf: { id: 1, lab: "D[j,1]", kind: "d" }, line: 1, d: "D[j,1] 도 버퍼에 쌓인다" },
        { buf: { id: 2, lab: "D[j,2]", kind: "d" }, line: 1, d: "D[j,2] 도 버퍼로" },
        { buf: { id: 3, lab: "D[j,3]", kind: "d" }, line: 1, d: "D[j,3] 도 버퍼로. 파일 j 의 블록 넷" },
        { buf: { id: 4, lab: "I[j]", sub: "A0~A3", kind: "i" }, line: 2, d: "I[j] 는 A0~A3 을 가리키게 쓴다" },
        { buf: { id: 5, lab: "D[k,0]", kind: "d" }, line: 1, d: "파일 k 의 D[k,0] 도 같은 버퍼로" },
        { buf: { id: 6, lab: "I[k]", sub: "blk[0]:A5", kind: "i" }, line: 2, d: "I[k] 는 blk[0]:A5" },
        { flush: true, line: 4, d: "버퍼가 찼다: 7 블록을 A0~A6 에 한 번에" },
        { buf: { id: 7, lab: "imap", sub: "j:A4 k:A6", kind: "m" }, line: 3, d: "inode 가 어디 있는지 imap 청크에 적는다" },
        { flush: true, line: 4, d: "imap 청크도 log 끝(A7)에 쓴다" },
        { cr: 7, line: 5, d: "주기적으로 CR 이 최신 imap(A7)을 가리킨다" }
      ],
      vars: { "imap[j]": "-", "imap[k]": "-" }
    },
    p12: {
      label: "p.11~12 D·I[k]·imap·CR",
      init: [],
      ops: [
        { buf: { id: 0, lab: "D", kind: "d" }, line: 1, d: "파일 k 의 data D 를 버퍼에" },
        { buf: { id: 1, lab: "I[k]", sub: "blk[0]:A0", kind: "i" }, line: 2, d: "I[k] 는 blk[0]:A0" },
        { buf: { id: 2, lab: "imap", sub: "map[k]:A1", kind: "m" }, line: 3, d: "imap 청크: map[k]:A1" },
        { flush: true, line: 4, d: "D·I[k]·imap 을 A0~A2 에 이어서 쓴다" },
        { cr: 2, line: 5, d: "CR: imap[k…k+N] 은 A2 에 있다" }
      ],
      vars: { "imap[k]": "-" }
    },
    p14: {
      label: "p.14 디렉터리 dir 에 foo 만들기",
      init: [],
      ops: [
        { buf: { id: 0, lab: "D[k]", kind: "d" }, line: 1, d: "새 파일 foo(inode k)의 data D[k]" },
        { buf: { id: 1, lab: "I[k]", sub: "blk[0]:A0", kind: "i" }, line: 2, d: "I[k] 는 blk[0]:A0" },
        { buf: { id: 2, lab: "D[dir]", sub: "(foo,k)", kind: "d" }, line: 1, d: "디렉터리 data 에 (foo, k) 항목" },
        { buf: { id: 3, lab: "I[dir]", sub: "blk[0]:A2", kind: "i" }, line: 2, d: "I[dir] 는 blk[0]:A2" },
        { buf: { id: 4, lab: "imap", sub: "k:A1 dir:A3", kind: "m" }, line: 3, d: "imap: map[k]:A1, map[dir]:A3" },
        { flush: true, line: 4, d: "다섯 블록을 A0~A4 에 한 번에" },
        { cr: 4, line: 5, d: "CR 이 imap(A4)을 가리킨다" }
      ],
      vars: { "imap[k]": "-", "imap[dir]": "-" }
    },
    p16_over: {
      label: "p.16 위: 덮어쓰기",
      init: [
        { id: 0, lab: "D0", kind: "d" }, { id: 1, lab: "I[k]", sub: "blk[0]:A0", kind: "i" },
        { id: 2, lab: "imap", sub: "map[k]:A1", kind: "m" }, { id: 3, lab: "…", kind: "x" }
      ],
      cr0: 2,
      ops: [
        { buf: { id: 4, lab: "D0", sub: "새 내용", kind: "d" }, line: 1, d: "D0 을 덮어쓴다. 제자리(A0)가 아니라 버퍼로" },
        { buf: { id: 5, lab: "I[k]", sub: "blk[0]:A4", kind: "i" }, line: 2, d: "새 I[k] 는 blk[0]:A4" },
        { buf: { id: 6, lab: "imap", sub: "map[k]:A5", kind: "m" }, line: 3, d: "inode 가 옮겨 갔으니 imap 도 새로" },
        { flush: true, line: 4, d: "A4~A6 에 이어 쓴다. A0 은 안 건드린다" },
        { cr: 6, line: 5, d: "CR 이 새 imap(A6)으로" },
        { garb: [0, 1, 2], line: 6, d: "옛 D0·I[k]·imap 은 아무도 안 가리킨다" }
      ],
      vars: { "imap[k]": "A1" }
    },
    p16_app: {
      label: "p.16 아래: 블록 덧붙이기",
      init: [
        { id: 0, lab: "D0", kind: "d" }, { id: 1, lab: "I[k]", sub: "blk[0]:A0", kind: "i" },
        { id: 2, lab: "imap", sub: "map[k]:A1", kind: "m" }, { id: 3, lab: "…", kind: "x" }
      ],
      cr0: 2,
      ops: [
        { buf: { id: 4, lab: "D1", kind: "d" }, line: 1, d: "파일 k 에 D1 을 덧붙인다" },
        { buf: { id: 5, lab: "I[k]", sub: "A0 / A4", kind: "i" }, line: 2, d: "새 I[k]: blk[0]:A0, blk[1]:A4" },
        { buf: { id: 6, lab: "imap", sub: "map[k]:A5", kind: "m" }, line: 3, d: "imap 도 새 inode(A5)로" },
        { flush: true, line: 4, d: "A4~A6 에 이어 쓴다" },
        { cr: 6, line: 5, d: "CR 이 새 imap(A6)으로" },
        { garb: [1, 2], line: 6, d: "옛 I[k]·imap 만 garbage. D0 은 아직 live" }
      ],
      vars: { "imap[k]": "A1" }
    }
  };

  var CW = 42, X0 = 56;
  function rect(x, y, w, h, fill, stroke, dash) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"' + (dash ? ' stroke-dasharray="3 2"' : '') + '/>';
  }
  function t(x, y, s, fs, fill, bold, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + fs + '" fill="' + (fill || "#222") + '" text-anchor="' + (anchor || "middle") + '"' + (bold ? ' font-weight="700"' : '') + '>' + s + '</text>';
  }
  function fillOf(b) { return b.kind === "d" ? "#d9d9d9" : b.kind === "m" ? "#efe9f6" : b.kind === "x" ? "#f6f6f6" : "#fff"; }

  // st: { buf: [blk], disk: {id: blk}, fresh: [id], garb: {id:1}, cr: id|null, cap }
  function draw(st) {
    var s = '<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg">';
    s += t(4, 14, st.cap.length > 34 ? st.cap.slice(0, 34) + "…" : st.cap, 12, "#3b2f4a", true, "start");
    // 메모리: write buffer
    s += t(4, 36, "write buffer (메모리)", 10, "#555", false, "start");
    s += rect(4, 42, 392, 34, "#fafafa", "#ccc");
    if (!st.buf.length) s += t(200, 63, "비어 있음", 11, "#aaa");
    st.buf.forEach(function (b, i) {
      var x = 8 + i * 48;
      s += rect(x, 46, 44, 26, b.kind === "d" ? "#fdeec2" : "#fff", "#e09a40");
      s += t(x + 22, 63, b.lab, 10, "#8a6000", true);
    });
    // 디스크
    s += t(4, 100, "disk", 10, "#555", false, "start");
    s += t(X0 + 4 * CW, 100, "→ 주소가 커지는 쪽으로 이어 쓴다", 9, "#999");
    // CR (고정 위치)
    s += rect(4, 128, 44, 40, "#e6e6e6", "#666");
    s += t(26, 144, "CR", 11, "#222", true);
    s += t(26, 160, st.cr === null ? "-" : "A" + st.cr, 10, "#d6465f", true);
    for (var i = 0; i < 8; i++) {
      var x = X0 + i * CW, b = st.disk[i];
      if (!b) { s += rect(x, 128, CW - 2, 40, "#fff", "#bbb", true); }
      else {
        var g = st.garb[i], fresh = st.fresh.indexOf(i) >= 0;
        s += rect(x, 128, CW - 2, 40, g ? "#ffd9d9" : fresh ? "#fdeec2" : fillOf(b), g ? "#d6465f" : fresh ? "#e09a40" : "#666");
        s += t(x + (CW - 2) / 2, 153, b.lab, 10, g ? "#d6465f" : "#222", true);
        if (b.sub) s += t(x + (CW - 2) / 2, 123, b.sub, 7, "#555");
        if (g) s += t(x + (CW - 2) / 2, 192, "garbage", 8, "#d6465f", true);
      }
      s += t(x + (CW - 2) / 2, 180, "A" + i, 9, "#777");
    }
    // CR → imap 화살표
    if (st.cr !== null) {
      var cx = X0 + st.cr * CW + (CW - 2) / 2;
      s += '<path d="M26,128 L26,106 L' + cx + ',106 L' + cx + ',116" fill="none" stroke="#d6465f" stroke-width="1.3"/>';
      s += '<path d="M' + (cx - 3) + ',112 L' + cx + ',118 L' + (cx + 3) + ',112" fill="none" stroke="#d6465f" stroke-width="1.3"/>';
    }
    // segment 괄호
    if (st.seg) {
      var a = X0 + st.seg[0] * CW, bb = X0 + st.seg[1] * CW + CW - 2;
      s += '<path d="M' + a + ',200 L' + a + ',206 L' + bb + ',206 L' + bb + ',200" fill="none" stroke="#1d65b3" stroke-width="1.2"/>';
      s += t((a + bb) / 2, 220, "segment (한 번의 순차 쓰기)", 10, "#1d65b3", true);
    }
    if (st.msg) s += t(4, 242, st.msg, 10, st.ok ? "#1d6b2a" : "#3b2f4a", true, "start");
    s += '</svg>';
    return s;
  }

  SIMS["lfs_write_trace"] = {
    title: "LFS 쓰기 따라가기: 버퍼 → segment → imap → CR (23강 p.6~16)",
    desc: "블록이 write buffer 에 모였다가 segment 하나로 log 끝에 쓰이고, 옛 판이 garbage 가 되는 과정을 칸마다 본다.",
    options: [
      { key: "scenario", label: "예제", values: Object.keys(SC).map(function (k) { return { value: k, label: SC[k].label }; }) }
    ],
    build: function (opts) {
      var sc = SC[opts.scenario] || SC.p6;
      var panels = [{ id: "lfs", title: "LFS 쓰기 (p.6·p.11·p.12)", lang: "c", lines: [
        "buffer += D;            // data 블록",
        "buffer += I;            // 새 inode",
        "buffer += imap chunk;   // inode 위치",
        "if (buffer full) write segment;  // 순차 1번",
        "every 30 s: CR = latest imap;",
        "old versions -> garbage;"
      ] }];
      var vkeys = Object.keys(sc.vars);
      var vars = [{ name: "버퍼", group: "메모리" }].concat(vkeys.map(function (k) { return { name: k, group: "메모리" }; }))
        .concat([{ name: "log 끝", group: "디스크" }, { name: "CR", group: "디스크" }, { name: "garbage", group: "디스크" }]);
      var st = { buf: [], disk: {}, fresh: [], garb: {}, cr: sc.cr0 === undefined ? null : sc.cr0, cap: "", seg: null };
      sc.init.forEach(function (b) { st.disk[b.id] = b; });
      var v = { "버퍼": "비어 있음", "log 끝": "A" + sc.init.length, "CR": st.cr === null ? "-" : "A" + st.cr, "garbage": "없음" };
      vkeys.forEach(function (k) { v[k] = sc.vars[k]; });
      function snap() { var r = {}; for (var k in v) r[k] = v[k]; return r; }
      function copy() { return JSON.parse(JSON.stringify(st)); }
      var steps = [];
      st.cap = sc.init.length ? "처음: A0~A3 이 이미 쓰여 있다" : "처음: 디스크도 버퍼도 비어 있다";
      steps.push({ desc: sc.init.length ? "파일 k: D0(A0), I[k](A1), imap(A2)" : "LFS 는 디스크를 하나의 log 로 본다", pc: { lfs: null }, vars: snap(), svg: draw(copy()) });
      var pending = [];
      sc.ops.forEach(function (op) {
        st.fresh = []; st.seg = null; st.msg = "";
        if (op.buf) {
          st.buf.push(op.buf); pending.push(op.buf);
          v["버퍼"] = st.buf.map(function (b) { return b.lab; }).join(" ");
          if (v["버퍼"].length > 18) v["버퍼"] = st.buf.length + " 블록";
          if (op.buf.kind === "m") {
            var m = op.buf.sub;
            vkeys.forEach(function (k) {
              var nm = k.replace("imap[", "").replace("]", "");
              var re = new RegExp("(?:map\\[)?" + nm + "\\]?:(A\\d)");
              var mm = m.match(re);
              if (mm) v[k] = mm[1];
            });
          }
        }
        if (op.flush) {
          var ids = pending.map(function (b) { return b.id; });
          pending.forEach(function (b) { st.disk[b.id] = b; });
          st.fresh = ids; st.seg = [ids[0], ids[ids.length - 1]];
          st.buf = []; pending = [];
          v["버퍼"] = "비어 있음";
          v["log 끝"] = "A" + (ids[ids.length - 1] + 1);
          st.msg = "positioning 1 번 + 블록 " + ids.length + " 개 전송";
        }
        if (op.cr !== undefined) { st.cr = op.cr; v.CR = "A" + op.cr; st.msg = "CR 만 고정 위치. 주기적으로 갱신"; }
        if (op.garb) {
          op.garb.forEach(function (id) { st.garb[id] = 1; });
          v.garbage = op.garb.map(function (id) { return "A" + id; }).join(" ");
          st.msg = "garbage 는 나중에 cleaner 가 치운다"; st.ok = true;
        }
        st.cap = op.d;
        steps.push({ desc: op.d, pc: { lfs: op.line }, vars: snap(), svg: draw(copy()) });
      });
      return { panels: panels, vars: vars, steps: steps };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
