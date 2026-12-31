(function () {
  var BUY_URL = "https://tpt12.gumroad.com/l/YOURNAME"; // placeholder: fill in once the Gumroad listing exists
  var $ = function (id) { return document.getElementById(id); };
  var files = []; // {dir, name}
  var INVALID = /[<>:"\/\\|?*\x00-\x1f]/;
  var RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

  ["buyTop", "buyModal"].forEach(function (id) { $(id).href = BUY_URL; });

  function splitName(n, keep) {
    var i = n.lastIndexOf(".");
    if (!keep || i <= 0) return [n, ""];
    return [n.slice(0, i), n.slice(i)];
  }
  function words(s) { return s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[\s_\-.]+/).filter(Boolean); }
  function changeCase(s, mode) {
    switch (mode) {
      case "lower": return s.toLowerCase();
      case "upper": return s.toUpperCase();
      case "title": return s.toLowerCase().replace(/(^|[\s_\-.])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
      case "kebab": return words(s).join("-").toLowerCase();
      case "snake": return words(s).join("_").toLowerCase();
    }
    return s;
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function opts() {
    return {
      find: $("find").value, repl: $("repl").value, mcase: $("fcase").checked, regex: $("fregex").checked,
      casing: $("case").value, numMode: $("numMode").value,
      numStart: parseInt($("numStart").value, 10) || 0, numStep: parseInt($("numStep").value, 10) || 1,
      numPad: Math.max(1, Math.min(8, parseInt($("numPad").value, 10) || 1)), numSep: $("numSep").value,
      prefix: $("prefix").value, suffix: $("suffix").value, keepExt: $("keepExt").checked
    };
  }

  // Pure: compute new names for a list of {dir,name}
  function compute(list, o) {
    var re = null, reErr = null;
    if (o.find) {
      try { re = new RegExp(o.regex ? o.find : esc(o.find), o.mcase ? "g" : "gi"); }
      catch (e) { reErr = "Invalid regular expression"; }
    }
    var res = list.map(function (f, i) {
      var p = splitName(f.name, o.keepExt), base = p[0], ext = p[1];
      if (re) base = base.replace(re, o.repl);
      base = changeCase(base, o.casing);
      if (o.numMode !== "none") {
        var n = String(o.numStart + i * o.numStep);
        while (n.length < o.numPad) n = "0" + n;
        base = o.numMode === "prefix" ? n + o.numSep + base : base + o.numSep + n;
      }
      base = o.prefix + base + o.suffix;
      return { dir: f.dir, old: f.name, nw: base + ext, base: base, status: "ok", msg: "" };
    });
    // checks
    var seen = {};
    res.forEach(function (r) {
      var k = (r.dir + "/" + r.nw).toLowerCase();
      (seen[k] = seen[k] || []).push(r);
    });
    res.forEach(function (r) {
      var stem = splitName(r.nw, true)[0];
      if (!r.nw.trim() || !r.base.trim() || !stem.trim()) { r.status = "bad"; r.msg = "Empty name"; }
      else if (INVALID.test(r.nw)) { r.status = "bad"; r.msg = "Invalid character"; }
      else if (/[. ]$/.test(r.nw)) { r.status = "bad"; r.msg = "Ends with dot/space"; }
      else if (RESERVED.test(stem)) { r.status = "bad"; r.msg = "Reserved name"; }
      else if (r.nw.length > 255) { r.status = "bad"; r.msg = "Name too long"; }
      var group = seen[(r.dir + "/" + r.nw).toLowerCase()];
      if (r.status === "ok" && group.length > 1) { r.status = "conflict"; r.msg = "Duplicate: " + group.length + " files get this name"; }
      if (r.status === "ok" && r.nw === r.old) { r.status = "same"; r.msg = "Unchanged"; }
    });
    return { rows: res, error: reErr };
  }

  function render() {
    var out = compute(files, opts()), tb = $("rows");
    tb.innerHTML = "";
    var bad = 0, same = 0, changed = 0;
    out.rows.forEach(function (r, i) {
      var tr = document.createElement("tr");
      if (r.status === "conflict" || r.status === "bad") { tr.className = "conflict"; bad++; }
      else if (r.status === "same") same++; else changed++;
      var label = r.status === "ok" ? "✔ OK" : r.status === "same" ? "Unchanged" : "⚠ " + r.msg;
      var cls = r.status === "ok" ? "st-ok" : r.status === "same" ? "st-unch" : "st-bad";
      var path = r.dir ? r.dir + "/" : "";
      [i + 1, path + r.old, "→", path + r.nw, label].forEach(function (v, c) {
        var td = document.createElement("td");
        td.textContent = v;
        if (c === 2) td.className = "arrow";
        if (c === 4) td.className = cls;
        if (c === 3 && r.status === "same") td.className = "same";
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    $("stats").textContent = files.length ? "(" + files.length + " files · " + changed + " would change · " + bad + " problems)" : "";
    var s = $("summary");
    var msgs = [];
    if (out.error) msgs.push(out.error + " – no find/replace applied.");
    if (bad) msgs.push(bad + " file(s) have conflicts or invalid names. The full version will not apply a batch with problems until they are fixed.");
    s.hidden = !msgs.length;
    s.textContent = msgs.join(" ");
    $("loaded").textContent = files.length ? files.length + " file(s) loaded (names only – contents are never read)." : "No files loaded.";
  }

  function setFiles(list) {
    files = Array.prototype.map.call(list, function (f) {
      var rel = f.webkitRelativePath || "";
      var dir = rel ? rel.split("/").slice(0, -1).join("/") : "";
      return { dir: dir, name: f.name };
    });
    render();
  }
  $("files").onchange = function (e) { setFiles(e.target.files); };
  $("folder").onchange = function (e) { setFiles(e.target.files); };
  $("sample").onclick = function () {
    files = ["IMG_0001.JPG", "IMG_0002.JPG", "IMG_0003.JPG", "Holiday Photo.png", "holiday photo.PNG", "Report Final v2.docx",
      "report_final_v2.docx", "notes.txt", "My Song (live).mp3"].map(function (n) { return { dir: "", name: n }; });
    render();
  };
  ["find", "repl", "fcase", "fregex", "case", "numMode", "numStart", "numStep", "numPad", "numSep", "prefix", "suffix", "keepExt"]
    .forEach(function (id) { $(id).oninput = $(id).onchange = render; });

  function upsell(feature) {
    $("mTitle").textContent = feature + " – full version";
    $("mText").textContent = feature === "Apply renames"
      ? "This demo only previews renames and never touches your files. The full version applies the renames to your files on disk."
      : "Saving and re-using rule sets is part of the full version.";
    $("modal").hidden = false;
  }
  document.querySelectorAll("button.locked").forEach(function (b) { b.onclick = function () { upsell(b.dataset.feature); }; });
  $("mClose").onclick = function () { $("modal").hidden = true; };

  window.Renamer = { compute: compute, setFiles: function (arr) { files = arr; render(); }, opts: opts };
  render();
})();
