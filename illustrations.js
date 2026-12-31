// Illustrations vectorielles des plats (nettes à toutes les tailles). Provisoires : on peut les remplacer par de vraies photos.
(function () {
  var BONE = "#fff1d6";
  function P(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || "") + "/>"; }
  function C(x, y, r, f, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : "") + "/>"; }
  function E(x, y, rx, ry, f, o, rot) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : "") + (rot ? ' transform="rotate(' + rot + " " + x + " " + y + ')"' : "") + "/>"; }
  function R(x, y, w, h, r, f, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : "") + "/>"; }
  function dots(l, r, f, o) { return l.map(function (p) { return C(p[0], p[1], r, f, o); }).join(""); }
  function put(el, x, y, s) { return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')">' + el + "</g>"; }
  function os(x, y, rot) { return '<g transform="rotate(' + rot + " " + x + " " + y + ')">' + R(x - 3, y - 4, 12, 8, 3, BONE) + C(x + 9, y - 3, 4.5, BONE) + C(x + 9, y + 3, 4.5, BONE) + "</g>"; }
  var DOTS = [[24, 52], [38, 62], [54, 68], [70, 58], [46, 40], [62, 34], [30, 40], [78, 48]];

  function poulet(v) {
    var g = "url(#" + { frit: "gFry", roti: "gDark", coree: "gRed", fromage: "gGold", miel: "gGold" }[v] + ")";
    var s = P("M66,30 C70,16 82,8 92,12 C98,16 94,26 84,34Z", g) + os(88, 10, -40);
    s += P("M10,62 C6,36 28,18 54,20 C78,22 94,40 86,62 C78,84 24,86 10,62Z", g) + E(40, 36, 18, 7, "#fff", 0.25, -20);
    if (v === "roti") s += '<g stroke="#2e1206" stroke-width="3.2" stroke-linecap="round" opacity=".5"><path d="M24,46 l16,14 M38,38 l18,16 M54,34 l18,16"/></g>' + dots([[30, 66], [60, 70], [70, 40]], 1.8, "#7fae3f", 0.9);
    else s += dots(DOTS, 2.3, v === "coree" ? "#5a0a04" : "#a4530f", 0.35);
    if (v === "coree") s += dots([[28, 46], [44, 34], [60, 44], [72, 56], [40, 62], [56, 60]], 1.6, "#fff7e0") + '<path d="M30,70 q2,10 6,0 M54,74 q2,9 6,0" stroke="#7a0f06" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (v === "fromage") s += '<path d="M20,52 q9,18 15,2 q8,16 16,0 q9,18 18,0" stroke="#ffe27a" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if (v === "miel") s += P("M18,38 q22,-14 46,-12 q-6,10 -8,22 q-4,-10 -10,2 q-6,-8 -12,6 q-6,-10 -16,0Z", "#e8921a", ' opacity=".85"') + E(44, 30, 14, 3, "#fff", 0.55, -15);
    return s;
  }
  function entier(v) { return put(poulet(v), 2, 6, 0.68) + put(poulet(v), 32, 28, 0.68); }
  function cuisse(v) {
    var g = "url(#" + (v === "miel" ? "gGold" : "gFry") + ")";
    var s = P("M52,58 L88,80 L80,90 L44,68Z", g) + os(82, 84, 30);
    s += P("M8,48 C6,24 30,12 50,20 C68,26 74,42 66,56 C58,72 40,78 26,72 C14,66 9,58 8,48Z", g) + E(34, 34, 14, 6, "#fff", 0.25, -25);
    s += dots([[20, 44], [34, 54], [50, 60], [52, 34], [26, 30], [58, 46]], 2.3, "#a4530f", 0.35);
    if (v === "miel") s += P("M14,34 q18,-12 38,-12 q-6,10 -8,20 q-4,-9 -10,2 q-6,-8 -10,5 q-6,-9 -10,-1Z", "#e8921a", ' opacity=".85"') + E(34, 26, 12, 3, "#fff", 0.55, -15);
    return s;
  }
  function aile(x, y, rot, g, grill) {
    return '<g transform="translate(' + x + "," + y + ") rotate(" + rot + ')">' + P("M0,0 C8,-16 34,-20 48,-8 C56,-1 52,12 38,16 C22,20 6,14 0,0Z", "url(#" + g + ")") + C(54, 4, 4.6, BONE) + C(58, 8, 3.6, BONE) +
      (grill ? '<g stroke="#2e1206" stroke-width="2.6" stroke-linecap="round" opacity=".5"><path d="M12,0 l8,8 M24,-6 l9,9 M36,-6 l7,8"/></g>' : dots([[14, -2], [26, -8], [38, -3], [24, 6], [10, 6]], 2, "#a4530f", 0.35)) + "</g>";
  }
  function ailes(v) { var g = v === "grill" ? "gDark" : "gFry", k = v === "grill"; return aile(30, 36, 20, g, k) + aile(6, 44, -12, g, k) + aile(18, 66, 6, g, k); }
  function boules() {
    function b(x, y) { return C(x, y, 17, "url(#gGold)") + dots([[x - 6, y - 5], [x + 5, y - 7], [x + 7, y + 4], [x - 4, y + 7]], 2, "#b8651a", 0.35) + E(x - 6, y - 9, 6, 3, "#fff", 0.3, -25); }
    return b(32, 66) + b(68, 66) + b(50, 40) + '<path d="M62,46 q12,14 6,34" stroke="#fff3b8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M62,46 q12,14 6,34" stroke="#ffd23c" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  }
  function baton() {
    function st(x, y, r) { return '<g transform="translate(' + x + "," + y + ") rotate(" + r + ')">' + R(0, 0, 76, 16, 8, "url(#gFry)") + dots([[14, 5], [28, 10], [42, 5], [56, 10], [68, 5]], 2, "#a4530f", 0.35) + E(76, 8, 4, 7, "#fff6e0") + "</g>"; }
    return st(10, 36, -16) + st(14, 58, -4);
  }
  function pepite(x, y, r, s) { return '<g transform="translate(' + x + "," + y + ") rotate(" + r + ") scale(" + s + ')">' + P("M0,8 C-2,-4 10,-10 20,-8 C32,-6 36,4 31,13 C26,22 8,24 1,16Z", "url(#gFry)") + dots([[10, 2], [22, 2], [18, 12], [8, 12]], 1.8, "#a4530f", 0.35) + "</g>"; }
  function nuggets() { return pepite(8, 28, -10, 1.05) + pepite(40, 22, 8, 1.05) + pepite(60, 40, 18, 1) + pepite(14, 54, 6, 1.1) + pepite(44, 52, -12, 1.1); }
  function popcorn() {
    var b = "";
    [[34, 44], [46, 38], [58, 42], [68, 48], [40, 52], [54, 50], [28, 52], [62, 54], [48, 30], [36, 36]].forEach(function (p, i) { b += C(p[0], p[1], 7 + (i % 3), "url(#gGold)") + C(p[0] + 2, p[1] - 2, 2, "#fff", 0.45); });
    return b + P("M24,54 L76,54 L70,92 L30,92Z", "#d92b1f") + P("M40,54 L45,54 L43,92 L38,92Z M56,54 L61,54 L60,92 L55,92Z", "#fff", ' opacity=".9"') + C(50, 72, 7, "#fff");
  }
  function riz() {
    var g = "";
    for (var i = 0; i < 26; i++) g += E(24 + (i * 17) % 52, 40 + (i * 11) % 28, 3, 1.4, "#e8bb70", 0.9, (i * 40) % 180);
    return E(50, 76, 46, 12, "#fff") + E(50, 74, 40, 9, "#f1e3cc") + P("M14,74 C16,46 40,32 50,32 C62,32 84,46 86,74 C70,82 30,82 14,74Z", "#c98d46") + g + dots([[34, 56], [60, 48], [70, 64], [46, 66]], 2.6, "#f07a1a") + dots([[44, 44], [66, 58], [28, 66], [54, 60]], 2.2, "#5ba83c") + dots([[38, 48], [58, 38]], 2.4, "#ffd23c");
  }
  function frites() {
    var s = "";
    for (var i = 0; i < 8; i++) s += '<g transform="rotate(' + ((i % 3) - 1) * 7 + " " + (30 + i * 6) + ' 60)">' + R(28 + i * 6, 14 + (i * 7) % 12, 5.4, 46, 2, "url(#gGold)") + "</g>";
    return s + P("M24,54 L76,54 L70,92 L30,92Z", "#d92b1f") + C(50, 72, 8, "#fff") + E(50, 70, 3.4, 4, "#d92b1f");
  }
  function cola() {
    return P("M28,14 L72,14 L65,90 L35,90Z", "url(#gCola)") + R(26, 12, 48, 5, 2, "#fff", 0.55) + R(36, 30, 14, 12, 3, "#fff", 0.28) + R(52, 46, 12, 12, 3, "#fff", 0.25) + R(32, 22, 4, 58, 2, "#fff", 0.2) + dots([[46, 70], [56, 64], [42, 56], [58, 78]], 1.6, "#fff", 0.35) +
      '<path d="M60,16 L68,-2" stroke="#d92b1f" stroke-width="4.5" stroke-linecap="round"/>';
  }
  function burger(o) {
    var y = 90, s = "";
    function patty() {
      var f = o.p === "boeuf" ? "#6a2f16" : (o.p === "grill" ? "url(#gDark)" : "url(#gFry)");
      s += R(10, y - 11, 80, 11, 5.5, f) + (o.p === "crispy" ? dots([[22, y - 6], [36, y - 4], [50, y - 7], [64, y - 4], [78, y - 6]], 1.8, "#a4530f", 0.4) : '<g stroke="#2a1006" stroke-width="2" opacity=".4"><path d="M24,' + (y - 9) + " l5,7 M40," + (y - 9) + " l5,7 M56," + (y - 9) + " l5,7 M72," + (y - 9) + ' l5,7"/></g>');
      y -= 10;
    }
    function fromage() { s += P("M12," + (y - 3) + " L88," + (y - 3) + " L88," + (y + 1) + " L74," + (y + 1) + " L70," + (y + 8) + " L64," + (y + 1) + " L12," + (y + 1) + "Z", "#ffc933"); y -= 4; }
    function salade() { s += P("M8," + y + " q4,-9 9,-2 t9,0 t9,0 t9,0 t9,0 t9,0 t9,0 t9,0 L92," + (y + 3) + " L8," + (y + 3) + "Z", "#69b83a"); y -= 5; }
    s += R(14, y - 12, 72, 12, 6, "url(#gBun)"); y -= 12;
    patty(); if (o.c) fromage(); salade();
    if (o.d) { patty(); if (o.c) fromage(); salade(); }
    s += R(14, y - 5, 72, 5, 2.5, "#e5412d"); y -= 4;
    s += P("M12," + y + " C12," + (y - 30) + " 88," + (y - 30) + " 88," + y + " Q50," + (y + 4) + " 12," + y + "Z", "url(#gBun)") + E(50, y - 6, 26, 5, "#fff", 0.18);
    [[34, -14, -20], [48, -18, 10], [62, -14, 25], [42, -9, 40], [56, -10, -30]].forEach(function (p) { s += E(p[0], y + p[1], 2.4, 1.3, "#fff3d6", 0.95, p[2]); });
    var top = y - 22, k = Math.min(1.25, 84 / (90 - top));
    return '<g transform="translate(50,90) scale(' + k + ') translate(-50,-90)">' + s + "</g>";
  }
  function shawarma(v) {
    var fill = {
      poulet: R(74, 16, 6, 15, 3, "#f0b04a") + R(82, 14, 6, 15, 3, "#e8a23a") + E(90, 28, 5, 3, "#fff", 0.9),
      mex: C(82, 20, 5, "#d92b1f") + C(76, 27, 3.4, "#5ba83c") + C(91, 25, 3.4, "#f6b21b") + E(84, 30, 7, 2.6, "#d92b1f", 0.8),
      boeuf: R(74, 16, 6, 15, 3, "#7a3b1f") + R(82, 14, 6, 15, 3, "#5a2a14") + E(90, 28, 5, 3, "#fff", 0.8)
    }[v];
    return P("M14,60 C16,34 48,16 78,20 C90,22 94,38 86,52 C76,74 38,90 22,82 C14,78 12,70 14,60Z", "url(#gTort)", ' stroke="#c9a15a" stroke-width="1.2"') +
      P("M14,62 C16,82 40,92 62,80 C54,72 44,62 38,50 C28,52 18,54 14,62Z", "#dfe3e8") + P("M17,74 C28,86 46,86 58,80 L54,74 C44,80 28,80 18,68Z", "#d92b1f", ' opacity=".92"') +
      E(82, 28, 15, 11, "#fff2d6", 1, -30) + E(78, 20, 10, 6, "#69b83a", 1, -30) + E(90, 22, 8, 5, "#7ccc45", 1, -30) + fill + E(36, 44, 12, 4, "#fff", 0.35, -35);
  }
  function pizza(v) {
    var s = C(50, 50, 45, "#e2a34d") + C(50, 50, 40, "#d63a21") + C(50, 50, 38, "#ffcf5c");
    for (var i = 0; i < 14; i++) {
      var a = i * 2.4, r = 30 * Math.sqrt((i + 0.5) / 14), x = (50 + r * Math.cos(a)).toFixed(1), y = (50 + r * Math.sin(a)).toFixed(1), t = v === "sup" ? ["viande", "poulet", "mer"][i % 3] : v;
      if (t === "viande") s += i % 2 ? C(x, y, 4.2, "#7a2a14") : C(x, y, 3.2, "#b8402a");
      else if (t === "poulet") s += E(x, y, 5, 3.4, "#f4dca8", 1, i * 30) + (i % 3 === 0 ? C(+x + 3, +y + 2, 1.8, "#5bb04a") : "");
      else if (t === "frit") s += i % 4 === 0 ? C(x, y, 3.2, "#222") + C(x, y, 1.2, "#ffcf5c") : C(x, y, 4.6, "#e79a2c") + C(+x + 1, +y - 1, 1.4, "#b8651a", 0.6);
      else s += i % 3 === 0 ? E(x, y, 4, 2.8, "#33333f", 1, i * 25) : (i % 3 === 1 ? P("M" + (x - 4) + "," + y + " q4,-6 8,0 q-2,5 -6,4Z", "#ff8a5c") : C(x, y, 1.8, "#4aa040"));
    }
    return s + '<g stroke="#b8741f" stroke-width="1" opacity=".45"><path d="M50,12 L50,88 M12,50 L88,50 M23,23 L77,77 M77,23 L23,77"/></g>';
  }
  function gateau() {
    var s = E(100, 90, 44, 6, "#fff") + E(100, 89, 40, 4, "#f0e2cc") + R(66, 56, 68, 30, 6, "#ffe1ea") + P("M66,56 q6,10 10,0 q6,12 12,0 q6,10 12,0 q6,12 12,0 q6,10 10,0 L134,50 L66,50Z", "#ff9db8") +
      R(80, 36, 40, 20, 5, "#fff") + P("M80,36 q5,8 10,0 q5,8 10,0 q5,8 10,0 q5,8 10,0 L120,32 L80,32Z", "#ff9db8") + dots([[86, 34], [100, 33], [114, 34]], 4.5, "#e2354a");
    [93, 100, 107].forEach(function (x, i) { s += R(x - 1.5, 16 + i % 2 * 2, 3, 14, 1, ["#4a90e2", "#ffd84a", "#d92b1f"][i]) + E(x, 13 + i % 2 * 2, 2.4, 3.6, "#ffb020"); });
    return s;
  }
  var cs = ["#ff6a13", "#d92b1f", "#ffc15e", "#4a90e2", "#5ba83c"];
  function fete() {
    var s = "";
    [[18, 22, 0], [182, 24, 2], [34, 14, 3]].forEach(function (b) { s += '<path d="M' + b[0] + "," + (b[1] + 10) + ' q-4,14 2,26" stroke="#bbb" fill="none"/>' + E(b[0], b[1], 9, 11, cs[b[2]]) + E(b[0] - 3, b[1] - 4, 2.4, 4, "#fff", 0.5); });
    for (var i = 0; i < 16; i++) s += R(8 + (i * 37) % 186, 6 + (i * 23) % 70, 3, 5, 1, cs[i % 5], 0.9);
    return s;
  }

  var ES = { fr: poulet("frit"), cu: cuisse("frit"), ai: ailes("frit"), fri: frites(), co: cola(), nu: nuggets(), po: popcorn(), ri: riz(), bu: burger({ p: "crispy" }), sh: shawarma("poulet"), pz: pizza("viande") };
  function wide(list) { return list.map(function (a) { return put(a[0], a[1], a[2], a[3]); }).join(""); }
  var SC = {
    p1: put(poulet("frit"), 50, 0, 1), p2: put(entier("frit"), 50, 0, 1), p3: put(poulet("roti"), 50, 0, 1), p4: put(entier("roti"), 50, 0, 1),
    p5: put(poulet("coree"), 50, 0, 1), p6: put(poulet("fromage"), 50, 0, 1), p7: put(cuisse("frit"), 50, 0, 1), p8: put(cuisse("miel"), 50, 0, 1),
    p9: put(ailes("frit"), 50, 0, 1), p10: put(ailes("grill"), 50, 0, 1), p11: put(boules(), 50, 0, 1), p12: put(baton(), 50, 0, 1),
    p13: put(nuggets(), 50, 0, 1), p14: put(popcorn(), 50, 0, 1), p15: put(riz(), 50, 0, 1), p16: put(frites(), 50, 0, 1), p17: put(cola(), 50, 0, 1),
    b1: put(burger({ p: "crispy" }), 50, 0, 1), b2: put(burger({ p: "grill" }), 50, 0, 1), b3: put(burger({ p: "crispy", d: 1, c: 1 }), 50, 0, 1),
    b4: put(burger({ p: "boeuf" }), 50, 0, 1), b5: put(burger({ p: "boeuf", c: 1 }), 50, 0, 1), b6: put(burger({ p: "boeuf", d: 1, c: 1 }), 50, 0, 1),
    b7: put(shawarma("poulet"), 50, 0, 1), b8: put(shawarma("mex"), 50, 0, 1), b9: put(shawarma("boeuf"), 50, 0, 1),
    z1: put(pizza("viande"), 50, 0, 1), z2: put(pizza("poulet"), 50, 0, 1), z3: put(pizza("frit"), 50, 0, 1), z4: put(pizza("mer"), 50, 0, 1), z5: put(pizza("sup"), 50, 0, 1),
    ma: wide([[ES.bu, 2, 14, 0.85], [ES.fri, 62, 20, 0.75], [ES.co, 112, 10, 0.88]]),
    mb: wide([[ES.ai, 0, 16, 0.85], [ES.ri, 60, 20, 0.8], [ES.co, 112, 10, 0.88]]),
    mc: wide([[ES.sh, 2, 14, 0.85], [ES.fri, 60, 20, 0.75], [ES.po, 108, 14, 0.82]]),
    md: wide([[ES.cu, 2, 14, 0.85], [ES.fri, 58, 20, 0.75], [ES.nu, 104, 14, 0.9]]),
    me: wide([[ES.fr, 0, 10, 0.9], [ES.fri, 62, 20, 0.75], [ES.co, 112, 10, 0.88]]),
    m2a: wide([[ES.bu, -4, 22, 0.7], [ES.bu, 28, 14, 0.74], [ES.cu, 64, 24, 0.66], [ES.fri, 98, 22, 0.66], [ES.co, 140, 10, 0.84]]),
    m2b: wide([[ES.fr, -2, 20, 0.66], [ES.bu, 32, 16, 0.72], [ES.sh, 68, 24, 0.62], [ES.po, 98, 24, 0.64], [ES.fri, 138, 16, 0.76]]),
    m2c: wide([[ES.pz, -2, 20, 0.74], [ES.ai, 50, 24, 0.7], [ES.fr, 96, 20, 0.74], [ES.nu, 146, 28, 0.62]]),
    an1: fete() + gateau() + put(ES.fr, 2, 34, 0.55) + put(ES.pz, 148, 38, 0.5) + put(ES.co, 168, 40, 0.4) + put(ES.co, 36, 44, 0.4)
  };
  window.illustrer = function (id) {
    if (!SC[id]) return "";
    return '<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + E(100, 56, 90, 40, "#ffcf8a", 0.4) + E(100, 93, 74, 5, "#5a2a0c", 0.14) + SC[id] + "</svg>";
  };
})();
