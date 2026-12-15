(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);

  // Quan hệ ngược: con -> cha/mẹ, vợ/chồng có hồ sơ riêng -> người chính.
  const parentOf = {};
  const partnerOf = {};
  Object.entries(PEOPLE).forEach(([id, p]) => {
    (p.children || []).forEach((c) => (parentOf[c] = id));
    (p.spouses || []).forEach((s) => s.id && (partnerOf[s.id] = id));
  });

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

  function renderNode(id) {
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
    ]);
  }

  function show(parts) {
    body.innerHTML = "";
    parts.filter(Boolean).forEach((x) => body.append(x));
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
  }

  $("#dialog-close").addEventListener("click", () => dialog.close());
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
  frame(viewport.clientWidth < 760 ? "nam" : "");
  new ResizeObserver(() => frame(branch.value)).observe(viewport);
  document.fonts.ready.then(() => frame(branch.value));
})();
