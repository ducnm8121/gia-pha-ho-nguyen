(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);

  // Quan hệ ngược: con -> cha/mẹ, vợ/chồng có hồ sơ riêng -> người chính.
  const parentOf = {};
  const partnerOf = {};
  function tinhQuanHe() {
    Object.entries(PEOPLE).forEach(([id, p]) => {
      (p.children || []).forEach((c) => (parentOf[c] = id));
      (p.spouses || []).forEach((s) => s.id && (partnerOf[s.id] = id));
    });
  }
  tinhQuanHe();

  function years(p) {
    if (p.born && p.died) return `${p.born} – ${p.died}`;
    if (p.born) return `Sinh ${p.born}`;
    if (p.died) return `Mất ${p.died}`;
    return "";
  }

  function el(tag, attrs = {}, ...kids) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    });
    kids.flat().forEach((k) => k !== null && k !== undefined && node.append(k));
    return node;
  }

  /* ---------- Sơ đồ cây ---------- */

  function personCard(p, opts) {
    const y = years(p);
    return el(
      "button",
      {
        type: "button",
        class: [
          "person",
          p.gender ? `g-${p.gender}` : "g-x",
          p.unknownName ? "unknown" : "",
          p.featured ? "featured" : "",
          opts.spouse ? "spouse" : "",
        ].join(" "),
        "aria-haspopup": "dialog",
        onclick: opts.onclick,
      },
      p.label ? el("span", { class: "p-label" }, p.label) : null,
      el("span", { class: "p-name" }, p.unknownName ? "Chưa rõ tên" : p.name),
      y ? el("span", { class: "p-years" }, y) : null,
      opts.spouse ? el("span", { class: "p-rel" }, opts.relLabel) : null
    );
  }

  function spouseLabel(main) {
    return main.gender === "nu" ? "Chồng" : "Vợ";
  }

  const isHouse = (id) => id !== "hai-thanh" && PEOPLE.nam.children.includes(id);
  // Số người con cháu góp (đã duyệt) nằm trong nhà này, kể cả đời sau.
  function demMoi(id) {
    return (PEOPLE[id].children || []).reduce((n, c) => n + (c.startsWith("gop-") ? 1 : 0) + demMoi(c), 0);
  }
  function houseButton(id) {
    const p = PEOPLE[id];
    const icon = el("span", { class: "house-icon", "aria-hidden": "true" });
    icon.innerHTML = '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7"/></svg>';
    return el("li", {}, el("button", {
      type:"button", id:"node-" + id, class:"couple house g-" + p.gender,
      "aria-haspopup":"dialog", onclick:() => openHouse(id)
    }, icon, el("span", {class:"house-copy"},
      el("small", {}, p.gender === "nu" ? "Gia đình bà" : "Gia đình ông"),
      el("strong", {}, p.name),
      demMoi(id) ? el("small", {class:"house-new"}, `+${demMoi(id)} người mới góp`) : null),
      el("span", {class:"house-more", "aria-hidden":"true"}, "›")));
  }

  function renderNode(id) {
    if (isHouse(id)) return houseButton(id);
    const p = PEOPLE[id];
    const couple = el("div", { class: "couple" + (p.featured ? " featured-couple" : ""), id: `node-${id}` });
    couple.append(personCard(p, { onclick: () => openPerson(id) }));

    (p.spouses || []).forEach((s) => {
      const sp = s.id ? PEOPLE[s.id] : { ...s, gender: p.gender === "nu" ? "nam" : "nu" };
      couple.append(
        el("span", { class: "tie", "aria-hidden": "true" }, "♥"),
        personCard(sp, {
          spouse: true,
          relLabel: spouseLabel(p),
          onclick: () => (s.id ? openPerson(s.id) : openSpouse(s, id)),
        })
      );
    });

    const li = el("li", {}, couple);
    if (p.childrenNote) li.append(el("p", { class: "children-note" }, p.childrenNote));
    if (p.children && p.children.length) {
      li.append(el("ul", {}, p.children.map(renderNode)));
    }
    return li;
  }

  function renderTree() {
    const tree = $("#tree");
    tree.innerHTML = "";
    tree.append(el("ul", { class: "root" }, renderNode(SITE.rootId)));
  }

  /* ---------- Hộp chi tiết ---------- */

  const dialog = $("#person-dialog");
  const body = $("#dialog-body");
  let currentHouse = null;

  function openHouse(id) {
    currentHouse = id;
    const p = PEOPLE[id];
    function member(person, role, action) {
      return el("button", {type:"button", class:"member", onclick:action},
        el("small", {}, role), el("strong", {}, person.name),
        years(person) ? el("span", {}, years(person)) : null);
    }
    const adults = el("div", {class:"adults"},
      member(p, p.gender === "nu" ? "Con gái ông Năm" : "Con trai ông Năm", () => openPerson(id)));
    for (const s of p.spouses || []) {
      adults.append(member(s.id ? PEOPLE[s.id] : s, spouseLabel(p),
        () => s.id ? openPerson(s.id) : openSpouse(s, id)));
    }
    const children = p.children.map(key => {
      const child = PEOPLE[key];
      return member(child, child.gender === "nu" ? "Con gái" : child.gender === "nam" ? "Con trai" : "Con", () => openPerson(key));
    });
    const notes = [...(p.details || []), p.childrenNote].filter(Boolean);
    show([
      el("p", {class:"d-eyebrow"}, "Ông Năm và bà Nhật"),
      el("h3", {id:"dialog-title"}, "Gia đình " + (p.gender === "nu" ? "bà " : "ông ") + p.name),
      el("div", {class:"house-map"}, adults, children.length ? el("div", {class:"offspring"}, children) : null),
      ...notes.map(note => el("p", {class:"house-note"}, note)),
      !children.length ? el("p", {class:"house-note muted"}, "Chưa có thông tin về các con trong gia phả.") : null,
      el("p", {class:"house-help"}, "Chạm vào tên để xem hồ sơ."),
      gopVe(p.name),
      themConButton(p.name),
      formButton("Gia đình " + p.name, "Bổ sung thông tin gia đình này"),
      el("button", {type:"button", class:"house-return", onclick:()=>dialog.close()}, "Về sơ đồ dòng họ")
    ], true);
  }

  // Đường dẫn biểu mẫu góp thông tin, điền sẵn tên người (nếu đã cấu hình trong data.js).
  function formUrl(name, conCua) {
    if (!SITE.formUrl) return "";
    const q = [];
    if (name && SITE.formNameEntry) q.push([SITE.formNameEntry, name]);
    if (conCua && SITE.formConCuaEntry) {
      q.push([SITE.formConCuaEntry, conCua]);
      if (SITE.formLoaiEntry) q.push([SITE.formLoaiEntry, "Thêm người mới"]);
    }
    return q.length
      ? `${SITE.formUrl}?usp=pp_url&` + q.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&")
      : SITE.formUrl;
  }
  function formButton(name, text) {
    const href = formUrl(name);
    return href ? el("a", { class: "btn-form", href, target: "_blank", rel: "noopener" }, text) : null;
  }
  // Nút "Thêm con của …": biểu mẫu chọn sẵn "Thêm người mới" và cha/mẹ là người này; ô tên để trống cho người góp tự ghi.
  function themConButton(name) {
    if (!SITE.formUrl || !SITE.formConCuaEntry) return null;
    return el("a", { class: "btn-form", href: formUrl("", name), target: "_blank", rel: "noopener" }, "Thêm con của " + name);
  }

  /* ---------- Thông tin con cháu góp (đã duyệt) ---------- */
  let gop = [];
  const chuan = (s) => String(s || "").normalize("NFC").toLowerCase().replace(/^gia đình\s+/, "").replace(/\s+/g, " ").trim();
  const NHAN = [["conCua", "Là con của"], ["sinh", "Sinh"], ["mat", "Mất"], ["gioiTinh", "Giới tính"], ["chaMe", "Cha mẹ"],
    ["voChong", "Vợ / chồng"], ["cacCon", "Các con"], ["khac", "Thông tin khác"], ["nguon", "Nguồn"]];
  function gopCard(g, coTen) {
    return el("div", { class: "gop" },
      coTen ? el("h5", {}, g.ai || "") : null,
      el("dl", {}, NHAN.filter(([k]) => g[k]).flatMap(([k, t]) => [el("dt", {}, t), el("dd", {}, g[k])])),
      el("p", { class: "gop-by" }, ["Góp bởi", g.nguoiDien, g.quanHe ? `(${g.quanHe})` : "", g.ngay ? `· ${g.ngay}` : ""].filter(Boolean).join(" ")));
  }
  function gopVe(name) {
    const ds = gop.filter((g) => chuan(g.ai) === chuan(name));
    return ds.length ? section("Con cháu bổ sung", ds.map((g) => gopCard(g, false))) : null;
  }
  function taiGop() {
    if (!SITE.gopUrl) return;
    fetch(SITE.gopUrl).then((r) => r.json()).then((d) => {
      gop = (d && d.gop) || [];
      if (!gop.length) return;
      $("#gop-items").replaceChildren(...gop.slice().reverse().map((g) => gopCard(g, true)));
      $("#gop-list").hidden = false;
      apDungGop();
      tinhQuanHe();
      renderTree();
      frame(branch.value);
    }).catch(() => {});
  }

  // Tìm người trong gia phả theo tên. Tên của vợ/chồng thì trả về người chính (người đứng trên cây).
  function timNguoi(name) {
    const t = chuan(name);
    if (!t) return null;
    for (const [id, p] of Object.entries(PEOPLE)) {
      if (chuan(p.name) === t) return partnerOf[id] || id;
    }
    for (const [id, p] of Object.entries(PEOPLE)) {
      if ((p.spouses || []).some((s) => chuan(s.name) === t)) return id;
    }
    return null;
  }

  // Áp những mục đã duyệt vào cây: thêm người mới dưới cha/mẹ đã chọn; chỉ điền vào ô còn trống, không ghi đè.
  function apDungGop() {
    const gioi = (g) => (g.gioiTinh === "Nam" ? "nam" : g.gioiTinh === "Nữ" ? "nu" : "");
    const nguon = (g) => ["Con cháu góp:", g.nguoiDien, g.quanHe ? `(${g.quanHe})` : "", g.ngay].filter(Boolean).join(" ");
    const voChong = (g) => {
      const [ten, ...con] = String(g.voChong).split(/[,;\n]/);
      return { name: ten.trim(), note: con.join(",").trim() };
    };
    let so = 0;
    gop.forEach((g) => {
      if (!g.ai || chuan(g.ai) === "" || /^gia đình\s/i.test(String(g.ai).trim())) return;
      if (g.loai === "Thêm người mới" && g.conCua) {
        if (chuan(g.ai) === chuan(g.conCua)) return;   // ghi nhầm tên cha/mẹ vào ô tên người mới
        const cha = timNguoi(g.conCua);
        if (!cha) return;
        const daCo = (PEOPLE[cha].children || []).find((c) => chuan(PEOPLE[c].name) === chuan(g.ai));
        if (daCo) return;
        const id = "gop-" + ++so;
        PEOPLE[id] = {
          name: String(g.ai).trim(), gender: gioi(g), born: g.sinh || "", died: g.mat || "",
          label: "Con cháu góp",
          details: g.khac ? [g.khac] : [],
          spouses: g.voChong ? [voChong(g)] : [],
          childrenNote: g.cacCon || "",
          sources: nguon(g),
          children: [],
        };
        (PEOPLE[cha].children = PEOPLE[cha].children || []).push(id);
        return;
      }
      if (g.loai === "Sửa chỗ chưa đúng") return;   // sửa thì chỉ hiện ở mục "Con cháu bổ sung"
      const id = timNguoi(g.ai);
      if (!id) return;
      const p = PEOPLE[id];
      if (!p.born && g.sinh) p.born = g.sinh;
      if (!p.died && g.mat) p.died = g.mat;
      if (!p.gender && gioi(g)) p.gender = gioi(g);
      if (!(p.spouses || []).length && g.voChong) p.spouses = [voChong(g)];
      if (!(p.children || []).length && !p.childrenNote && g.cacCon) p.childrenNote = g.cacCon;
    });
  }

  function linkTo(id, text) {
    return el("button", { type: "button", class: "link", onclick: () => openPerson(id) }, text || PEOPLE[id].name);
  }

  function section(title, ...content) {
    return el("section", { class: "d-section" }, el("h4", {}, title), ...content);
  }

  function openPerson(id) {
    const p = PEOPLE[id];
    const parts = [];
    const y = years(p);

    parts.push(
      el("p", { class: "d-eyebrow" }, p.label || (p.gender === "nam" ? "Nam" : p.gender === "nu" ? "Nữ" : "Thành viên")),
      el("h3", { id: "dialog-title" }, p.name),
      y ? el("p", { class: "d-years" }, y) : null,
      p.summary ? el("p", { class: "d-summary" }, p.summary) : null
    );

    if (p.details && p.details.length) {
      parts.push(el("ul", { class: "d-details" }, p.details.map((d) => el("li", {}, d))));
    }

    const rel = [];
    const mainId = partnerOf[id];
    const parentId = parentOf[id];
    if (parentId) {
      const par = PEOPLE[parentId];
      const names = [linkTo(parentId)];
      (par.spouses || []).forEach((s) => names.push(" & ", s.id ? linkTo(s.id) : s.name));
      rel.push(el("p", {}, el("strong", {}, "Cha mẹ: "), names));
    }
    if (mainId) {
      rel.push(el("p", {}, el("strong", {}, `${p.gender === "nu" ? "Chồng" : "Vợ"}: `), linkTo(mainId)));
    }
    (p.spouses || []).forEach((s) => {
      const label = p.gender === "nu" ? "Chồng" : "Vợ";
      const extra = [s.born ? `sinh ${s.born}` : "", s.died ? `mất ${s.died}` : "", s.note].filter(Boolean).join(" · ");
      rel.push(
        el("p", {}, el("strong", {}, `${label}: `), s.id ? linkTo(s.id) : s.name, extra ? el("span", { class: "muted" }, ` — ${extra}`) : null)
      );
    });

    const kids = (p.children && p.children.length ? p.children : mainId ? PEOPLE[mainId].children : []) || [];
    if (kids.length) {
      rel.push(
        el("div", {}, el("strong", {}, `Các con (${kids.length}):`),
          el("ol", { class: "d-children" }, kids.map((k) => el("li", {}, linkTo(k), years(PEOPLE[k]) ? el("span", { class: "muted" }, ` · ${years(PEOPLE[k])}`) : null))))
      );
    }
    if (p.childrenNote) rel.push(el("p", {}, el("strong", {}, "Các con: "), p.childrenNote));
    if (rel.length) parts.push(section("Gia đình", rel));

    if (p.sources) parts.push(el("p", { class: "d-source" }, "Nguồn: ", p.sources));
    parts.push(gopVe(p.name));
    if (!p.unknownName) parts.push(themConButton(p.name));
    parts.push(formButton(p.name, "Báo sửa, bổ sung thông tin về " + (p.unknownName ? "người này" : p.name)));

    show(parts);
  }

  function openSpouse(s, mainId) {
    const main = PEOPLE[mainId];
    const label = main.gender === "nu" ? "Chồng" : "Vợ";
    const facts = [s.born ? `Sinh ${s.born}` : "", s.died ? `Mất ${s.died}` : ""].filter(Boolean).join(" · ");
    show([
      el("p", { class: "d-eyebrow" }, `${label} của ${main.name}`),
      el("h3", { id: "dialog-title" }, s.name),
      facts ? el("p", { class: "d-years" }, facts) : null,
      s.note ? el("p", { class: "d-summary" }, s.note) : null,
      section("Gia đình", el("p", {}, el("strong", {}, `${label}: `), linkTo(mainId))),
      main.sources ? el("p", { class: "d-source" }, "Nguồn: ", main.sources) : null,
      gopVe(s.name),
      formButton(s.name, "Báo sửa, bổ sung thông tin về " + s.name),
    ]);
  }

  function show(parts, isHouse = false) {
    body.innerHTML = "";
    if (currentHouse && !isHouse) {
      body.append(el("button", {type:"button", class:"link back-house", onclick:()=>openHouse(currentHouse)},
        "‹ Về gia đình " + PEOPLE[currentHouse].name));
    }
    parts.filter(Boolean).forEach((x) => body.append(x));
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
  }

  $("#dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { currentHouse = null; });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  /* ---------- Phóng to / thu nhỏ ---------- */

  const viewport = $("#tree-viewport");
  const treeEl = $("#tree");
  const branch = $("#branch");
  let zoom = 1, x = 0, y = 0, minimum = .25;
  const limit = (n, low, high) => Math.min(high, Math.max(low, n));
  function draw() {
    const bound = (pos, gap) => gap >= 24 ? gap / 2 : limit(pos, gap - 12, 12);
    x = bound(x, viewport.clientWidth - treeEl.offsetWidth * zoom);
    y = bound(y, viewport.clientHeight - treeEl.offsetHeight * zoom);
    treeEl.style.transform = `translate(${x}px,${y}px) scale(${zoom})`;
    $("#zoom-level").textContent = Math.round(zoom * 100) + "%";
    $("#zoom-in").disabled = zoom >= 3;
    $("#zoom-out").disabled = zoom <= minimum;
  }
  function scaleTo(value, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2, dx = 0, dy = 0) {
    const next = limit(value, minimum, 3);
    x = cx + dx - (cx - x) * next / zoom;
    y = cy + dy - (cy - y) * next / zoom;
    zoom = next;
    draw();
  }
  function frame(id) {
    const w = viewport.clientWidth, h = viewport.clientHeight;
    minimum = Math.min(1, (w - 30) / treeEl.offsetWidth, (h - 30) / treeEl.offsetHeight);
    branch.value = id;
    zoom = minimum;
    x = y = 0;
    if (id) {
      const node = document.getElementById("node-" + id);
      zoom = Math.max(minimum, Math.min(1.2, (w - 24) / node.parentElement.offsetWidth));
      const box = node.getBoundingClientRect(), root = treeEl.getBoundingClientRect();
      const prev = root.width / treeEl.offsetWidth;
      x = w / 2 - (box.left + box.width / 2 - root.left) * zoom / prev;
      y = 20 - (box.top - root.top) * zoom / prev;
    }
    draw();
  }
  branch.onchange = () => frame(branch.value);
  $("#zoom-in").onclick = () => scaleTo(zoom * 1.3);
  $("#zoom-out").onclick = () => scaleTo(zoom / 1.3);
  $("#zoom-fit").onclick = () => frame("");
  const pointers = new Map();
  let moved = false, start;
  function gesture() {
    const [a,b = a] = pointers.values();
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.max(1, Math.hypot(b.x-a.x,b.y-a.y))};
  }
  viewport.addEventListener("pointerdown", e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    const point = {x:e.clientX, y:e.clientY};
    if (!pointers.size) { moved = false; start = point; }
    else moved = true;
    pointers.set(e.pointerId, point);
    e.target.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId)) return;
    if (!moved && Math.hypot(e.clientX-start.x,e.clientY-start.y) < 5) return;
    moved = true;
    const before = gesture(), rect = viewport.getBoundingClientRect();
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    const after = gesture();
    scaleTo(zoom * after.distance / before.distance, before.x-rect.left, before.y-rect.top,
      after.x-before.x, after.y-before.y);
  });
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) {
    viewport.addEventListener(type, e => pointers.delete(e.pointerId));
  }
  viewport.addEventListener("click", e => {
    if (moved && e.detail) e.stopPropagation();
  }, true);
  viewport.addEventListener("wheel", e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const rect = viewport.getBoundingClientRect();
    scaleTo(zoom * Math.exp(-e.deltaY * .01), e.clientX-rect.left, e.clientY-rect.top);
  }, {passive:false});
  viewport.addEventListener("focusin", e => {
    if (!e.target.matches(":focus-visible")) return;
    const a = e.target.getBoundingClientRect(), b = viewport.getBoundingClientRect();
    x += b.left + b.width/2 - a.left - a.width/2;
    y += b.top + b.height/2 - a.top - a.height/2;
    draw();
  });

  /* ---------- Ngày giỗ ---------- */

  function renderDeathDays() {
    const tb = $("#death-days tbody");
    DEATH_DAYS.forEach((d, i) => tb.append(el("tr", {}, el("td", {}, String(i + 1)), el("td", {}, d.role), el("td", {}, d.date))));
  }

  /* ---------- Khởi động ---------- */

  renderTree();
  renderDeathDays();
  $("#updated").textContent = SITE.updated;
  taiGop();
  if (SITE.formUrl) {
    $("#form-link").href = formUrl("");
    $("#form-cta").hidden = false;
  }
  frame(viewport.clientWidth < 760 ? "nam" : "");
  new ResizeObserver(() => frame(branch.value)).observe(viewport);
  document.fonts.ready.then(() => frame(branch.value));
})();
