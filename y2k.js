(function () {
  "use strict";
  var Y2K = window.Y2K = window.Y2K || {};

  Y2K.motion = function (reduce) {
    var root = document.documentElement;
    if (reduce) root.setAttribute("data-motion", "reduce");
    else root.removeAttribute("data-motion");
  };

  Y2K.tabs = function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    if (!tabs.length || list.dataset.y2kReady) return;
    list.dataset.y2kReady = "true";
    var select = function (tab, focus, quiet) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
        var id = t.getAttribute("aria-controls");
        var panel = id && document.getElementById(id);
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      if (!quiet) list.dispatchEvent(new CustomEvent("y2k:tab", { bubbles: true, detail: { tab: tab, value: tab.dataset.value || tab.textContent.trim() } }));
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { select(t, false, false); });
      t.addEventListener("keydown", function (e) {
        var i = tabs.indexOf(t), n = tabs.length, next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % n];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + n) % n];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[n - 1];
        if (next) { e.preventDefault(); select(next, true, false); }
      });
    });
    var current = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    select(current, false, true);
  };

  Y2K.marquee = function (marquee) {
    var btn = marquee.querySelector(".y2k-marquee-pause");
    if (!btn || marquee.dataset.y2kReady) return;
    marquee.dataset.y2kReady = "true";
    var set = function (paused) {
      marquee.classList.toggle("is-paused", paused);
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      btn.setAttribute("aria-label", paused ? "Resume the marquee" : "Pause the marquee");
      btn.textContent = paused ? "▶" : "‖";
    };
    set(marquee.classList.contains("is-paused"));
    btn.addEventListener("click", function () { set(!marquee.classList.contains("is-paused")); });
  };

  Y2K.player = function (player) {
    var btn = player.querySelector("[data-play]");
    if (!btn || player.dataset.y2kReady) return;
    player.dataset.y2kReady = "true";
    var stop = player.querySelector("[data-stop]");
    var set = function (playing) {
      player.classList.toggle("is-paused", !playing);
      if (playing) player.classList.remove("is-stopped");
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
      btn.setAttribute("aria-label", playing ? "Pause" : "Play");
      btn.textContent = playing ? "\u275A\u275A" : "\u25B6";
      player.dispatchEvent(new CustomEvent("y2k:play", { bubbles: true, detail: { playing: playing } }));
    };
    set(!player.classList.contains("is-paused"));
    btn.addEventListener("click", function () { set(player.classList.contains("is-paused")); });
    if (stop) stop.addEventListener("click", function () { set(false); player.classList.add("is-stopped"); });
  };

  Y2K.loading = function (region, on) {
    region.setAttribute("aria-busy", on ? "true" : "false");
    var id = region.dataset.status;
    var status = id && document.getElementById(id);
    if (!status) return;
    var busy = Array.prototype.some.call(document.querySelectorAll('[data-status][aria-busy="true"]'), function (r) { return r.dataset.status === id; });
    var text = busy ? "Loading" : "";
    if (status.textContent !== text) status.textContent = text;
  };

  var flash = function (dialog) {
    dialog.classList.remove("is-flash");
    void dialog.offsetWidth;
    dialog.classList.add("is-flash");
    var key = dialog.querySelector("[autofocus]") || dialog.querySelector(".y2k-dialog-keys button");
    if (key) key.focus();
  };

  Y2K.dialog = function (dialog) {
    if (dialog.dataset.y2kReady) return;
    dialog.dataset.y2kReady = "true";
    var pressedOutside = false;
    var outside = function (e) {
      var r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener("pointerdown", function (e) { pressedOutside = e.target === dialog && outside(e); });
    dialog.addEventListener("click", function (e) {
      if (e.target !== dialog || !pressedOutside || !outside(e)) return;
      pressedOutside = false;
      if (dialog.classList.contains("y2k-alert") || dialog.dataset.dismiss === "none") flash(dialog);
      else dialog.close("dismiss");
    });
    dialog.addEventListener("cancel", function () { dialog.returnValue = "cancel"; });
    dialog.querySelectorAll("[data-close]").forEach(function (btn) {
      btn.addEventListener("click", function () { dialog.close(btn.dataset.close || "cancel"); });
    });
  };

  Y2K.opener = function (btn) {
    if (btn.dataset.y2kReady) return;
    btn.dataset.y2kReady = "true";
    btn.addEventListener("click", function () {
      var dialog = document.getElementById(btn.dataset.dialog);
      if (!dialog || dialog.open) return;
      Y2K.dialog(dialog);
      dialog.returnValue = "";
      dialog.showModal();
    });
  };

  var alerts = 0;
  Y2K.alert = function (options) {
    options = options || {};
    var el = function (tag, cls, text) {
      var node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      return node;
    };
    var id = "y2k-alert-" + (++alerts);
    var dialog = el("dialog", "y2k-window y2k-dialog y2k-alert" + (options.dither ? " y2k-dialog-dither" : ""));
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-labelledby", id + "-title");
    dialog.setAttribute("aria-describedby", id + "-text");

    var bar = el("div", "y2k-titlebar");
    var title = el("p", "y2k-titlebar-title", options.title || "Alert");
    title.id = id + "-title";
    var winbtns = el("div", "y2k-winbtns");
    var x = el("button", "y2k-winbtn", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Close");
    x.dataset.close = "cancel";
    winbtns.appendChild(x);
    bar.appendChild(title);
    bar.appendChild(winbtns);

    var body = el("div", "y2k-window-body");
    var icon = el("span", "y2k-alert-icon" + (options.icon === "stop" ? " y2k-alert-icon-stop" : ""));
    icon.setAttribute("aria-hidden", "true");
    var text = el("div", "y2k-alert-text");
    text.id = id + "-text";
    text.appendChild(el("p", "", options.message || ""));
    if (options.detail) text.appendChild(el("p", "", options.detail));
    var keys = el("form", "y2k-dialog-keys");
    keys.method = "dialog";
    var buttons = options.buttons || [{ label: "OK", value: "ok", primary: true }];
    var primary = buttons.filter(function (b) { return b.primary; })[0] || buttons[0];
    buttons.forEach(function (b) {
      var key = el("button", "y2k-btn" + (b.primary ? " y2k-btn-primary" : ""), b.label);
      key.value = b.value;
      if (b === primary) key.autofocus = true;
      keys.appendChild(key);
    });
    body.appendChild(icon);
    body.appendChild(text);
    body.appendChild(keys);
    dialog.appendChild(bar);
    dialog.appendChild(body);
    document.body.appendChild(dialog);
    Y2K.dialog(dialog);

    return new Promise(function (resolve) {
      dialog.addEventListener("close", function () {
        var value = dialog.returnValue || "cancel";
        dialog.remove();
        resolve(value);
      });
      dialog.showModal();
    });
  };

  Y2K.poll = function (poll) {
    var inputs = Array.prototype.slice.call(poll.querySelectorAll('input[type="radio"]'));
    var options = poll.querySelector(".y2k-poll-options");
    var results = poll.querySelector(".y2k-poll-results");
    if (!inputs.length || !options || !results || poll.dataset.y2kReady) return;
    poll.dataset.y2kReady = "true";
    var total = poll.querySelector(".y2k-poll-total");
    var submit = poll.querySelector('[type="submit"]');
    var peek = poll.querySelector("[data-poll-results]");
    var peekLabel = peek && peek.textContent;
    var yours = null;
    var votes = function (input) { return parseInt(input.dataset.votes, 10) || 0; };
    var plural = function (n) { return n + (n === 1 ? " vote" : " votes"); };
    var span = function (cls, text) {
      var node = document.createElement("span");
      node.className = cls;
      if (text) node.textContent = text;
      return node;
    };
    var draw = function () {
      var sum = inputs.reduce(function (all, input) { return all + votes(input); }, 0);
      results.textContent = "";
      inputs.forEach(function (input) {
        var n = votes(input);
        var pct = sum ? Math.round(n / sum * 100) : 0;
        var li = document.createElement("li");
        li.className = "y2k-poll-result" + (input === yours ? " is-yours" : "");
        li.style.setProperty("--value", pct);
        li.appendChild(span("y2k-poll-name", input.closest("label").textContent.trim()));
        li.appendChild(span("y2k-poll-count", pct + "% (" + plural(n) + (input === yours ? ", yours" : "") + ")"));
        li.appendChild(span("y2k-poll-bar")).setAttribute("aria-hidden", "true");
        results.appendChild(li);
      });
      if (total) total.textContent = plural(sum) + " in all";
      return sum;
    };
    var show = function (on) {
      if (on) draw();
      results.hidden = !on;
      inputs.forEach(function (input) { input.closest("label").hidden = on; });
      if (total) total.hidden = !on;
      if (submit) submit.hidden = on;
      if (peek) {
        peek.hidden = !!yours;
        peek.textContent = on ? (peek.dataset.pollResults || "Back to the vote") : peekLabel;
        peek.setAttribute("aria-pressed", on ? "true" : "false");
      }
    };
    if (poll.classList.contains("is-voted")) yours = inputs.filter(function (input) { return input.checked; })[0] || inputs[0];
    show(!!yours);
    if (peek) peek.addEventListener("click", function () { show(results.hidden); });
    poll.addEventListener("submit", function (e) {
      e.preventDefault();
      var pick = inputs.filter(function (input) { return input.checked; })[0];
      if (!pick || yours) return;
      yours = pick;
      pick.dataset.votes = votes(pick) + 1;
      poll.classList.add("is-voted");
      show(true);
      results.setAttribute("tabindex", "-1");
      results.focus();
      var counts = {};
      inputs.forEach(function (input) { counts[input.value] = votes(input); });
      poll.dispatchEvent(new CustomEvent("y2k:vote", { bubbles: true, detail: { value: pick.value, votes: counts, total: draw() } }));
    });
  };

  var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  Y2K.calendar = function (calendar) {
    var now = new Date();
    var asked = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(calendar.dataset.month || "");
    var year = asked ? Number(asked[1]) : now.getFullYear();
    var month = asked ? Number(asked[2]) - 1 : now.getMonth();
    var first = new Date(year, month, 1);
    var blanks = first.getDay();
    var days = new Date(year, month + 1, 0).getDate();
    var today = year === now.getFullYear() && month === now.getMonth() ? now.getDate() : 0;

    var table = document.createElement("table");
    table.createCaption().textContent = first.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    var head = table.createTHead().insertRow();
    WEEKDAYS.forEach(function (name) {
      var th = document.createElement("th");
      th.scope = "col";
      th.abbr = name;
      th.textContent = name.slice(0, 2);
      head.appendChild(th);
    });
    var body = table.createTBody();
    var row;
    for (var i = 0; i < Math.ceil((blanks + days) / 7) * 7; i++) {
      if (i % 7 === 0) row = body.insertRow();
      var cell = row.insertCell();
      var day = i - blanks + 1;
      if (day < 1 || day > days) continue;
      cell.textContent = day;
      if (day === today) cell.setAttribute("aria-current", "date");
    }
    calendar.textContent = "";
    calendar.appendChild(table);
  };

  Y2K.wizard = function (wizard) {
    var steps = Array.prototype.slice.call(wizard.querySelectorAll(".y2k-wizard-step"));
    var back = wizard.querySelector("[data-back]");
    var next = wizard.querySelector("[data-next]");
    var finish = wizard.querySelector('.y2k-wizard-keys [type="submit"]');
    if (!steps.length || !back || !next || !finish || wizard.dataset.y2kReady) return;
    wizard.dataset.y2kReady = "true";
    wizard.noValidate = true;
    var count = wizard.querySelector(".y2k-wizard-count");
    var last = steps.length - 1;
    var at = 0;
    var show = function (i) {
      at = i;
      steps.forEach(function (step, n) { step.hidden = n !== i; });
      back.disabled = i === 0;
      next.hidden = i === last;
      finish.hidden = i !== last;
      if (count) count.textContent = "Step " + (i + 1) + " of " + steps.length;
    };
    var go = function (i) {
      show(i);
      steps[i].focus();
    };
    var valid = function () {
      return Array.prototype.every.call(steps[at].querySelectorAll("input, select, textarea"), function (field) { return field.reportValidity(); });
    };
    steps.forEach(function (step) { step.setAttribute("tabindex", "-1"); });
    back.addEventListener("click", function () { go(at - 1); });
    next.addEventListener("click", function () { if (valid()) go(at + 1); });
    finish.addEventListener("click", function (e) { if (e.detail > 1) e.preventDefault(); });
    wizard.addEventListener("submit", function (e) {
      var ok = valid();
      if (ok && at === last) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (ok) go(at + 1);
    }, true);
    wizard.addEventListener("reset", function () { show(0); });
    show(0);
  };

  Y2K.list = function (list) {
    var table = list.querySelector("table");
    if (!table || !table.tHead || !table.tBodies.length || list.dataset.y2kReady) return;
    list.dataset.y2kReady = "true";
    var body = table.tBodies[0];
    var heads = Array.prototype.slice.call(table.tHead.rows[0].cells);
    var value = function (row, i) {
      var cell = row.cells[i];
      return cell.dataset.value || cell.textContent.trim();
    };
    var compare = function (a, b) {
      if (a !== "" && b !== "" && !isNaN(a - b)) return a - b;
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    };
    heads.forEach(function (head, i) {
      if (!head.hasAttribute("data-sort")) return;
      var button = document.createElement("button");
      button.type = "button";
      while (head.firstChild) button.appendChild(head.firstChild);
      head.appendChild(button);
      button.addEventListener("click", function () {
        var down = head.getAttribute("aria-sort") === "ascending";
        heads.forEach(function (other) { other.removeAttribute("aria-sort"); });
        head.setAttribute("aria-sort", down ? "descending" : "ascending");
        Array.prototype.slice.call(body.rows)
          .sort(function (a, b) { return compare(value(a, i), value(b, i)) * (down ? -1 : 1); })
          .forEach(function (row) { body.appendChild(row); });
      });
    });
  };

  Y2K.init = function (root) {
    root = root || document;
    root.querySelectorAll(".y2k-poll").forEach(Y2K.poll);
    root.querySelectorAll(".y2k-calendar").forEach(function (c) { if (!c.querySelector("table")) Y2K.calendar(c); });
    root.querySelectorAll(".y2k-list").forEach(Y2K.list);
    root.querySelectorAll(".y2k-wizard").forEach(Y2K.wizard);
    root.querySelectorAll(".y2k-dialog").forEach(Y2K.dialog);
    root.querySelectorAll("[data-dialog]").forEach(Y2K.opener);
    root.querySelectorAll('.y2k-tabs[role="tablist"]').forEach(Y2K.tabs);
    root.querySelectorAll(".y2k-marquee").forEach(Y2K.marquee);
    root.querySelectorAll(".y2k-winamp, .y2k-discman, .y2k-deck").forEach(Y2K.player);
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { Y2K.init(); });
  else Y2K.init();
})();
