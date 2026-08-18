(function () {
  var ART_W = 390;
  var ART_H = 844;
  var ART_PC_W = 1440;
  var ART_PC_H = 900;
  var TAP = 420;
  var WIN_IN_MS = 320;
  var WIN_OUT_MS = 260;
  var SHEET_MS = 380;
  var root = document.documentElement;
  var stage = document.getElementById("stage");
  var safe = document.getElementById("safe");
  var board = document.getElementById("board");
  var menu = document.getElementById("menu");
  var portfolio = document.getElementById("portfolio");
  var work = document.getElementById("work");
  var glow = document.getElementById("glow");
  var win = document.getElementById("win");
  var closeBtn = document.getElementById("close");
  var sheet = document.getElementById("sheet");
  var sheetClose = document.getElementById("sheet-close");
  var mobileRoot = document.getElementById("Mobile");
  var pcRoot = document.getElementById("PC");
  var pcSafe = document.getElementById("pc-safe");
  var pcBoardWrap = document.getElementById("pc-board-wrap");
  var pcClose = document.getElementById("pc-close");
  var pcDotYellow = document.getElementById("pc-dot-yellow");
  var pcDotGreen = document.getElementById("pc-dot-green");
  var pcWork = document.getElementById("pc-work");
  var pcWorkStack = document.querySelector(".pc-work-stack");
  var lastTap = 0;
  var lastWork = 0;
  var fitRaf = 0;
  var sheetTimer = 0;
  var winTimer = 0;
  var winInRaf = 0;
  var closing = false;
  var PRESS_MS = 150;

  function readPx(name) {
    var raw = getComputedStyle(root).getPropertyValue(name);
    var n = parseFloat(raw);
    return isFinite(n) ? n : 0;
  }

  function viewportBox() {
    var vv = window.visualViewport;
    var w =
      vv && vv.width
        ? vv.width
        : root.clientWidth || window.innerWidth || 0;
    var h =
      vv && vv.height
        ? vv.height
        : window.innerHeight || root.clientHeight || 0;
    return {
      left: vv ? vv.offsetLeft : 0,
      top: vv ? vv.offsetTop : 0,
      w: Math.max(1, w),
      h: Math.max(1, h)
    };
  }

  function isPcView() {
    return window.innerWidth >= 721;
  }

  function applyDevice() {
    var pc = isPcView();
    root.classList.toggle("is-pc", pc);
    root.classList.toggle("is-mobile", !pc);
    root.removeAttribute("data-device");
    if (mobileRoot) {
      mobileRoot.removeAttribute("hidden");
      mobileRoot.style.removeProperty("display");
    }
    if (pcRoot) {
      pcRoot.removeAttribute("hidden");
      pcRoot.style.removeProperty("display");
    }
  }

  function innerSlot(box) {
    var host = isPcView() ? pcSafe : safe;
    var padL = readPx("--sal");
    var padR = readPx("--sar");
    var padT = readPx("--sat");
    var padB = readPx("--sab");
    if (host) {
      var cs = getComputedStyle(host);
      padL = parseFloat(cs.paddingLeft) || padL;
      padR = parseFloat(cs.paddingRight) || padR;
      padT = parseFloat(cs.paddingTop) || padT;
      padB = parseFloat(cs.paddingBottom) || padB;
    }
    return {
      w: Math.max(1, box.w - padL - padR),
      h: Math.max(1, box.h - padT - padB)
    };
  }

  function fit() {
    var box = viewportBox();
    var slot = innerSlot(box);
    applyDevice();
    var isPc = isPcView();
    root.style.setProperty("--avail-w", slot.w + "px");
    root.style.setProperty("--avail-h", slot.h + "px");
    if (isPc) {
      var pcScaleW = slot.w / ART_PC_W;
      var pcScaleH = slot.h / ART_PC_H;
      var pcScale = pcScaleW;
      var boardX = 0;
      var boardY = 0;
      if (!isFinite(pcScale) || pcScale <= 0) pcScale = 1;
      if (ART_PC_H * pcScale > slot.h + 0.5) {
        pcScale = Math.min(pcScaleW, pcScaleH);
        if (!isFinite(pcScale) || pcScale <= 0) pcScale = 1;
        boardX = (slot.w - ART_PC_W * pcScale) / 2;
        boardY = (slot.h - ART_PC_H * pcScale) / 2;
      }
      if (!isFinite(boardX) || boardX < 0) boardX = 0;
      if (!isFinite(boardY) || boardY < 0) boardY = 0;
      var barScale = Math.max(1, pcScale);
      root.style.setProperty("--s-pc", String(pcScale));
      root.style.setProperty("--s-pc-bar", String(barScale));
      root.style.setProperty("--board-x-pc", boardX + "px");
      root.style.setProperty("--board-y-pc", boardY + "px");
      if (pcBoardWrap) {
        pcBoardWrap.style.width = ART_PC_W * pcScale + "px";
        pcBoardWrap.style.height = ART_PC_H * pcScale + "px";
        pcBoardWrap.style.left = boardX + "px";
        pcBoardWrap.style.top = boardY + "px";
      }
      if (pcRoot) {
        pcRoot.style.left = box.left + "px";
        pcRoot.style.top = box.top + "px";
        pcRoot.style.width = box.w + "px";
        pcRoot.style.height = box.h + "px";
      }
      return;
    }
    var scaleW = slot.w / ART_W;
    var scaleH = slot.h / ART_H;
    var scale = scaleW;
    var boardX = 0;
    if (!isFinite(scale) || scale <= 0) scale = 1;
    if (ART_H * scaleW > slot.h + 0.5) {
      scale = Math.min(scaleW, scaleH);
      if (!isFinite(scale) || scale <= 0) scale = 1;
      boardX = (slot.w - ART_W * scale) / 2;
    }
    root.style.setProperty("--s", String(scale));
    root.style.setProperty("--board-x", boardX + "px");
    root.style.setProperty("--board-y", "0px");
    if (stage) {
      stage.style.left = box.left + "px";
      stage.style.top = box.top + "px";
      stage.style.width = box.w + "px";
      stage.style.height = box.h + "px";
    }
  }

  function requestFit() {
    if (fitRaf) return;
    fitRaf = window.requestAnimationFrame(function () {
      fitRaf = 0;
      fit();
    });
  }

  function fitSoon() {
    fit();
    window.setTimeout(fit, 50);
    window.setTimeout(fit, 250);
    window.setTimeout(fit, 500);
  }

  function hideMenu() {
    if (menu) menu.hidden = true;
  }

  function hideGlow() {
    if (glow) glow.hidden = true;
  }

  function showGlow() {
    if (glow) glow.hidden = false;
  }

  function toggleMenu() {
    if (!menu) return;
    menu.hidden = !menu.hidden;
  }

  function reduceMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function cancelWinTimers() {
    window.clearTimeout(winTimer);
    if (winInRaf) {
      window.cancelAnimationFrame(winInRaf);
      winInRaf = 0;
    }
  }

  function hideSheet(instant) {
    if (!sheet) return;
    window.clearTimeout(sheetTimer);
    sheet.classList.remove("open");
    if (instant || reduceMotion()) {
      sheet.hidden = true;
      return;
    }
    sheetTimer = window.setTimeout(function () {
      sheet.hidden = true;
    }, SHEET_MS);
  }

  function markHome() {
    if (!board) return;
    board.setAttribute("data-node-id", "1:2");
    board.setAttribute("data-name", "Mobile");
  }

  function markOpening() {
    if (!board) return;
    board.setAttribute("data-node-id", "17:16");
    board.setAttribute("data-name", "opening animation");
  }

  function winShowInstant() {
    if (!win) return;
    win.classList.add("win-in");
  }

  function winHideInstant() {
    if (!win) return;
    win.classList.remove("win-in");
  }

  function openHome() {
    if (!board) return;
    closing = false;
    cancelWinTimers();
    hideMenu();
    hideGlow();
    hideSheet(true);
    lastWork = 0;
    board.setAttribute("data-screen", "home");
    markHome();
    if (!win) return;
    winHideInstant();
    if (reduceMotion()) {
      winShowInstant();
      return;
    }
    winInRaf = window.requestAnimationFrame(function () {
      winInRaf = window.requestAnimationFrame(function () {
        winInRaf = 0;
        if (board.getAttribute("data-screen") !== "home" || closing) return;
        winShowInstant();
      });
    });
  }

  function finishOpening() {
    closing = false;
    cancelWinTimers();
    winHideInstant();
    hideGlow();
    hideSheet(true);
    if (board) board.setAttribute("data-screen", "opening");
    markOpening();
  }

  function closeHome() {
    if (!board || board.getAttribute("data-screen") !== "home") return;
    closing = true;
    cancelWinTimers();
    hideGlow();
    lastTap = 0;
    lastWork = 0;
    hideMenu();
    var wait = reduceMotion() ? 0 : WIN_OUT_MS;
    if (sheet && !sheet.hidden) {
      hideSheet(reduceMotion());
      if (!reduceMotion()) wait = Math.max(wait, SHEET_MS);
    }
    winHideInstant();
    if (wait <= 0) {
      finishOpening();
      return;
    }
    winTimer = window.setTimeout(finishOpening, wait);
  }

  function openSheet() {
    if (!sheet) return;
    if (!board || board.getAttribute("data-screen") !== "home") return;
    if (closing) return;
    hideGlow();
    window.clearTimeout(sheetTimer);
    sheet.hidden = false;
    board.setAttribute("data-node-id", "43:6");
    board.setAttribute("data-name", "Mobile file opend [work]");
    if (reduceMotion()) {
      sheet.classList.add("open");
      return;
    }
    sheet.classList.remove("open");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        sheet.classList.add("open");
      });
    });
  }

  function closeSheet() {
    hideSheet(false);
    if (board && board.getAttribute("data-screen") === "home") {
      markHome();
    }
  }

  function watchMedia(query) {
    if (!window.matchMedia) return;
    var mq = window.matchMedia(query);
    if (mq.addEventListener) {
      mq.addEventListener("change", fitSoon);
    } else if (mq.addListener) {
      mq.addListener(fitSoon);
    }
  }

  function onTouchMove(event) {
    event.preventDefault();
  }

  fit();

  if (portfolio) {
    portfolio.addEventListener("click", function (event) {
      event.preventDefault();
      if (!board || board.getAttribute("data-screen") !== "opening") return;
      if (closing) return;
      var now = Date.now();
      if (now - lastTap < TAP) {
        lastTap = 0;
        openHome();
        return;
      }
      lastTap = now;
      toggleMenu();
    });
  }

  if (work) {
    work.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (!board || board.getAttribute("data-screen") !== "home") return;
      if (closing) return;
      if (!win || !win.classList.contains("win-in")) return;
      var now = Date.now();
      if (now - lastWork < TAP) {
        lastWork = 0;
        openSheet();
        return;
      }
      lastWork = now;
      showGlow();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeHome();
    });
  }

  if (sheetClose) {
    sheetClose.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      lastWork = 0;
      closeSheet();
    });
  }

  window.addEventListener("resize", requestFit);
  window.addEventListener("orientationchange", fitSoon);
  window.addEventListener("pageshow", fitSoon);
  window.addEventListener("load", requestFit);
  document.addEventListener("touchmove", onTouchMove, { passive: false });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", requestFit);
    window.visualViewport.addEventListener("scroll", requestFit);
  }
  function pressEl(el) {
    if (!el) return;
    if (reduceMotion()) return;
    el.classList.remove("pc-press");
    void el.offsetWidth;
    el.classList.add("pc-press");
    window.setTimeout(function () {
      el.classList.remove("pc-press");
    }, PRESS_MS + 30);
  }

  function bindPress(el) {
    if (!el) return;
    el.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      pressEl(el);
    });
  }

  bindPress(pcClose);
  bindPress(pcDotYellow);
  bindPress(pcDotGreen);

  if (pcWork) {
    pcWork.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      pressEl(pcWorkStack || pcWork);
    });
  }

  watchMedia("(orientation: landscape)");
  watchMedia("(orientation: portrait)");
  watchMedia("(prefers-reduced-motion: reduce)");
  watchMedia("(min-width: 721px)");
  watchMedia("(max-width: 720px)");

  fitSoon();
})();
