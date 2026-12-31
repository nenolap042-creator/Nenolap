import { db } from "./config.js"; // Path bilkul sahi hona chahiye
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


const WA_NO = "918077176854", ADMIN_EMAIL = "nenolap042@gmail.com";
const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250'%3E%3Crect width='400' height='250' fill='%230f172a'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2338bdf8' font-family='sans-serif' font-size='22' font-weight='bold'%3ENenoLap%3C/text%3E%3C/svg%3E";
const DOORSTEP_PINS = ["201206", "201001", "201002", "201003", "201004", "201005", "201006", "201007", "201008", "201009", "201010", "201102"];
const COD_ADVANCE_LIMIT = 2500;

const $ = id => document.getElementById(id);

//const getStore = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
//const setStore = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// --- Firebase Store Helpers ---
window.getStore = async (k, d) => {
  try {
    const snap = await getDoc(doc(db, "panelData", k));
    if (snap.exists()) return snap.data().value ?? d;
    return d;
  } catch (e) {
    console.error("DB Read Error:", e);
    return d;
  }
};

window.setStore = async (k, v) => {
  try {
    await setDoc(doc(db, "panelData", k), { value: v });
  } catch (e) {
    console.error("DB Save Error:", e);
  }
};

const normPhone = p => String(p || "").replace(/\D/g, "").slice(-10);
const fmtINR = n => "₹" + Number(n || 0).toLocaleString("en-IN");
const waShareUrl = t => `https://wa.me/${WA_NO}?text=${encodeURIComponent(t)}`;
const renderStars = r => { const n = Math.max(1, Math.min(5, +r || 5)); return "★".repeat(n) + "☆".repeat(5 - n); };
const trackEvent = (e, p = {}) => { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: e, ...p }); if (typeof window.gtag === "function") window.gtag("event", e, p); };
const escHtml = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function sendToEmail(subject, dataObj, msgId) {
  const el = msgId ? $(msgId) : null;
  if (el) el.innerText = "⏳ Sending...";
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${ADMIN_EMAIL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ _subject: subject, _template: "table", _captcha: "false", ...dataObj })
    });
    if (!res.ok) throw new Error(res.status);
    if (el) el.innerText = `✓ Saved & emailed to ${ADMIN_EMAIL}!`;
  } catch {
    if (el) el.innerText = "✓ Saved locally (email pending).";
  }
}

const defaultServices = [
  { id: "lap-1", section: "laptop", bookingValue: "Laptop Screen Replacement", title: "Screen Replacement", img: "laptop/screen-replace.jpg", desc: "Original LED, FHD, and IPS laptop panels replaced neatly." },
  { id: "lap-2", section: "laptop", bookingValue: "Laptop Battery Replacement", title: "Battery Replacement", img: "laptop/battery-replace.jpg", desc: "Genuine OEM batteries with replacement warranty." },
  { id: "lap-3", section: "laptop", bookingValue: "Laptop Motherboard Repair", title: "Motherboard Repair", img: "laptop/motherboard-repair.jpg", desc: "Chip-level diagnostics for no-power and liquid damage." },
  { id: "lap-4", section: "laptop", bookingValue: "Laptop SSD Upgrade", title: "SSD Storage Upgrade", img: "laptop/ssd-upgrade.jpg", desc: "Faster boot & performance with NVMe/SATA SSD." },
  { id: "lap-5", section: "laptop", bookingValue: "Laptop RAM Upgrade", title: "RAM Memory Upgrade", img: "laptop/ram-upgrade.jpg", desc: "DDR4/DDR5 memory upgrade for smooth multitasking." },
  { id: "lap-6", section: "laptop", bookingValue: "Laptop Hinges & Body Repair", title: "Hinges & Body Repair", img: "laptop/hinges-body-repair.jpg", desc: "Broken hinges, bezels, and panel restoration." },
  { id: "lap-7", section: "laptop", bookingValue: "Laptop Speaker Replacement", title: "Speaker Replacement", img: "laptop/speaker-replace.jpg", desc: "Crisp internal laptop speaker replacement." },
  { id: "cctv-1", section: "cctv", bookingValue: "CCTV Installation", title: "CCTV Camera Installation", img: "cctv/cctv-installation.jpg", desc: "Indoor & outdoor HD/4K camera mounting." },
  { id: "cctv-2", section: "cctv", bookingValue: "DVR & NVR Setup", title: "DVR & NVR Setup", img: "cctv/dvr-nvr-setup.jpg", desc: "Recorder setup, HDD install & 24/7 recording." },
  { id: "cctv-3", section: "cctv", bookingValue: "IP Camera Configuration", title: "IP Camera Configuration", img: "cctv/ip-camera-configuration.jpg", desc: "Wi-Fi & PoE camera setup with alerts." },
  { id: "cctv-4", section: "cctv", bookingValue: "Mobile Monitoring Setup", title: "Mobile Monitoring Setup", img: "cctv/mobile-monitoring-setup.jpg", desc: "Android & iOS live view configuration." },
  { id: "cctv-5", section: "cctv", bookingValue: "CCTV Maintenance & Repair", title: "Maintenance & Repair", img: "cctv/maintenance-repair.jpg", desc: "No-video, cable, SMPS & DVR troubleshooting." }
];
const DEF_USER = "nenolap_admin", DEF_PASS = "NenoLap@2026#Admin", DEF_RECOVERY = "NENOLAP-RESET-2026";
const DEF_DELIVERY = { codCharge: 49, freeDeliveryMin: 999 }, DEF_UPI = { enabled: true, upiId: "8077176854@upi", payeeName: "NenoLap Store", customQrImage: "" }, DEF_CLOUD = { firebaseProjectId: "", gaMeasurementId: "" };
const DEF_VIDEOS = [{ id: 1, title: "Laptop SSD Upgrade & Speed Test", type: "mp4", src: "videos/ssd-upgrade.mp4" }, { id: 2, title: "4-Camera CCTV Wiring Demo", type: "youtube", src: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" }];
const DEF_FEEDBACK = [{ id: 1, name: "Amit Verma", service: "Laptop Motherboard Repair", rating: 5, text: "Same day diagnosis aur fair price.", date: "Dec 2026" }];
const DEF_GALLERY = [
  { id: 1, caption: "Happy Customer — Laptop SSD Upgrade", img: "laptop/ssd-upgrade.jpg" },
  { id: 2, caption: "Doorstep CCTV Installation Completed", img: "cctv/cctv-installation.jpg" }
];
const defaultProducts = [
  { id: 1, name: "512GB NVMe M.2 High-Speed SSD", category: "Laptop Parts", price: 2699, oldPrice: 3800, image: "laptop/ssd-upgrade.jpg", stock: "In Stock", desc: "Fast boot & storage upgrade." },
  { id: 2, name: "8GB DDR4 3200MHz Laptop RAM", category: "Laptop Parts", price: 1599, oldPrice: 2200, image: "laptop/ram-upgrade.jpg", stock: "In Stock", desc: "Compatible with major laptop brands." },
  { id: 3, name: "OEM Laptop Replacement Battery", category: "Laptop Parts", price: 1850, oldPrice: 2500, image: "laptop/battery-replace.jpg", stock: "In Stock", desc: "Reliable replacement backup." },
  { id: 4, name: "4-Channel Full HD CCTV Combo Kit", category: "CCTV & Security", price: 7499, oldPrice: 9999, image: "cctv/cctv-installation.jpg", stock: "In Stock", desc: "Complete surveillance kit." },
  { id: 5, name: "33W SuperVOOC / PD Fast Charger", category: "Mobile Accessories", price: 599, oldPrice: 999, image: FALLBACK_IMG, stock: "In Stock", desc: "Universal fast wall charger." }
];

let adminUsername = localStorage.getItem("nenolap_admin_username") || DEF_USER;
let adminPassword = localStorage.getItem("nenolap_admin_password") || DEF_PASS;
let adminRecoveryKey = localStorage.getItem("nenolap_admin_recovery_key") || DEF_RECOVERY;

// Pehle default values rakhein, phir initApp() DB se load karega
let cloudConfig = { ...DEF_CLOUD };
let services = [...defaultServices];
let products = [...defaultProducts];
let cart = [];
let customerRecords = [];
let flaggedPhones = [];
let deliveryConfig = { ...DEF_DELIVERY };
let upiConfig = { ...DEF_UPI };
let repairVideos = [...DEF_VIDEOS];
let feedbacks = [...DEF_FEEDBACK];
let customerGallery = [...DEF_GALLERY];
let currentCategory = "All", quickBuyItem = null, adminUnlocked = false, billingLoaded = false, activeTermsTarget = "service";

// let adminUsername = localStorage.getItem("nenolap_admin_username") || DEF_USER;
// let adminPassword = localStorage.getItem("nenolap_admin_password") || DEF_PASS;
// let adminRecoveryKey = localStorage.getItem("nenolap_admin_recovery_key") || DEF_RECOVERY;
// let cloudConfig = { ...DEF_CLOUD, ...getStore("nenolap_cloud_config", {}) };
// let services = getStore("nenolap_services", [...defaultServices]), products = getStore("nenolap_products", [...defaultProducts]);
// let cart = getStore("nenolap_cart", []), customerRecords = getStore("nenolap_customer_records", []);
// let flaggedPhones = getStore("nenolap_flagged_phones", []);
// let deliveryConfig = { ...DEF_DELIVERY, ...getStore("nenolap_delivery_config", {}) }, upiConfig = { ...DEF_UPI, ...getStore("nenolap_upi_config", {}) };
// let repairVideos = getStore("nenolap_videos", [...DEF_VIDEOS]), feedbacks = getStore("nenolap_feedbacks", [...DEF_FEEDBACK]);
// let customerGallery = getStore("nenolap_customer_gallery", [...DEF_GALLERY]);
// let currentCategory = "All", quickBuyItem = null, adminUnlocked = false, billingLoaded = false, activeTermsTarget = "service";

const sliderTimers = {};
function setupAutoSlider(containerId, itemCount, threshold = 4, intervalMs = 3000) {
  const el = $(containerId);
  if (!el) return;
  if (sliderTimers[containerId]) { clearInterval(sliderTimers[containerId]); delete sliderTimers[containerId]; }
  const shouldSlide = itemCount > threshold;
  el.classList.toggle("auto-slider", shouldSlide);
  if (containerId === "repairVideosGrid") el.classList.toggle("grid-cards", !shouldSlide);
  if (!shouldSlide) { el.scrollTo({ left: 0, behavior: "auto" }); return; }
  sliderTimers[containerId] = setInterval(() => {
    const playingVideo = el.querySelector("video:not([paused])");
    if (el.matches(":hover") || playingVideo) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    if (el.scrollLeft + el.clientWidth >= maxScroll - 8) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: 298, behavior: "smooth" });
  }, intervalMs);
}
function slideContainer(containerId, dir) {
  $(containerId)?.scrollBy({
    left: dir * 298, behavior: "smooth"
  });
}

const saveAll = () => {
  setStore("nenolap_services", services); setStore("nenolap_products", products); setStore("nenolap_cart", cart);
  setStore("nenolap_delivery_config", deliveryConfig); setStore("nenolap_upi_config", upiConfig); setStore("nenolap_videos", repairVideos);
  setStore("nenolap_feedbacks", feedbacks); setStore("nenolap_customer_gallery", customerGallery); setStore("nenolap_cloud_config", cloudConfig);
  setStore("nenolap_flagged_phones", flaggedPhones);
};
const closeDrawer = () => $("mobileDrawer").classList.remove("open"), closeModal = id => $(id).classList.remove("open");

const readFileToInput = (e, hid, nid) => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxW = 1000;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      $(hid).value = canvas.toDataURL("image/jpeg", 0.72);
      if (nid) $(nid).value = f.name;
    };
    img.onerror = () => {
      $(hid).value = ev.target.result;
      if (nid) $(nid).value = f.name;
    };
    img.src = ev.target.result;
  };
  r.readAsDataURL(f);
};

function toggleBookingTerms() {
  const box = $("bTermsDetails"), btn = $("bTermsToggleBtn");
  if (!box || !btn) return;
  const isHidden = box.style.display === "none" || !box.style.display;
  box.style.display = isHidden ? "block" : "none";
  btn.setAttribute("aria-expanded", String(isHidden));
  btn.innerText = isHidden ? "Terms & Conditions छुपाएं (Hide conditions)" : "Terms & Conditions देखें (Show all conditions)";
}
function acceptTermsAndClose() {
  const cb = activeTermsTarget === "store" ? document.querySelector(".overlay.open input[type='checkbox'][id$='Consent']") : $("bConsent");
  if (cb) cb.checked = true;
  closeModal("termsModal");
}

function evaluatePin(pin) {
  const clean = String(pin || "").replace(/\D/g, "").slice(0, 6);
  if (clean.length < 6) return { ok: true, msg: "", warn: false };
  if (DOORSTEP_PINS.includes(clean)) return { ok: true, msg: "✓ Doorstep Service & Delivery Available", warn: false };
  if (clean.startsWith("20")) return { ok: true, msg: "ℹ NCR/UP Zone: Courier / Paid Visit Applicable", warn: false };
  return { ok: true, msg: "⚠ Outside Local Zone: Pre-approval Required", warn: true };
}
function checkServicePin() { const r = evaluatePin($("bPin")?.value), el = $("bPinMsg"); if (!el) return; el.textContent = r.msg; el.className = "pin-status" + (r.warn ? " warn" : ""); }
function checkOrderPin(m) { const r = evaluatePin($(m + "Pin")?.value), el = $(m + "PinMsg"); if (!el) return; el.textContent = r.msg; el.className = "pin-status" + (r.warn ? " warn" : ""); }
function computeRiskFlags(phone, amount, payMode) {
  const p = normPhone(phone), flags = [];
  if (flaggedPhones.includes(p)) flags.push("FLAGGED_PHONE");
  const recentSame = customerRecords.filter(r => r.normalizedPhone === p && (Date.now() - (r.createdAt || 0)) < 24 * 3600 * 1000);
  if (recentSame.length >= 2) flags.push("RAPID_REPEAT");
  if (payMode === "Cash on Delivery (COD)" && (+amount || 0) >= COD_ADVANCE_LIMIT) flags.push("HIGH_VALUE_COD");
  return flags;
}
function flagPhoneNumber() { const p = normPhone($("flagPhoneInput")?.value); if (p.length !== 10) return alert("Valid 10-digit phone dalein."); if (!flaggedPhones.includes(p)) flaggedPhones.push(p); saveAll(); $("flagPhoneInput").value = ""; renderFlaggedPhones(); renderAdminCustomerRecords(); }
function unflagPhoneNumber(p) { flaggedPhones = flaggedPhones.filter(x => x !== p); saveAll(); renderFlaggedPhones(); renderAdminCustomerRecords(); }
function renderFlaggedPhones() { const el = $("flaggedPhonesList"); if (!el) return; el.innerHTML = flaggedPhones.length ? "Flagged: " + flaggedPhones.map(p => `<span class="risk-pill high">${escHtml(p)} <a href="javascript:void(0)" onclick="unflagPhoneNumber('${p}')" style="color:#fff;margin-left:4px;">✕</a></span>`).join(" ") : "No flagged numbers"; }
function setPaymentStatus(id, status) { const r = customerRecords.find(x => x.id === id); if (!r) return; r.paymentStatus = status; r.paymentVerifiedAt = new Date().toLocaleString("en-IN"); setStore("nenolap_customer_records", customerRecords); renderAdminCustomerRecords(); }

function ensureBillingIframeLoaded(force = false) {
  const iframe = $("billingIframe");
  if (!iframe || (billingLoaded && !force)) return;
  iframe.src = force ? `billing.html?t=${Date.now()}` : "billing.html";
  billingLoaded = true;
}
function reloadBillingFrame() { ensureBillingIframeLoaded(true); }
function printBillingFrame() { ensureBillingIframeLoaded(false); const win = $("billingIframe")?.contentWindow; if (win) { win.focus(); win.print(); } }

function createBillFromRecord(recId) {
  const r = customerRecords.find(x => x.id === recId); if (!r) return;
  switchAdminTab("billing", document.querySelector('.stratify-nav-btn[data-tab="billing"]'));
  ensureBillingIframeLoaded(false);
  const iframe = $("billingIframe");
  const applyFill = () => {
    const win = iframe.contentWindow, doc = iframe.contentDocument;
    if (!win || !doc || typeof win.switchMode !== "function") return;
    const today = new Date().toISOString().split("T")[0];
    if (r.type === "Service") {
      win.switchMode("SERVICE"); win.newForm();
      doc.getElementById("date").value = today; doc.getElementById("custName").value = r.customerName || "";
      doc.getElementById("mobile").value = r.phone || ""; doc.getElementById("address").value = `${r.address || ""}${r.pinCode ? " - " + r.pinCode : ""}`;
      doc.getElementById("issue").value = `${r.details || ""}${r.notes ? " | " + r.notes : ""}`; doc.getElementById("status").value = "PENDING";
      win.syncAllPrintAddrs(); win.calcTotal();
    } else {
      win.switchMode("SALE"); win.newForm();
      doc.getElementById("invDate").value = today; doc.getElementById("orderRef").value = r.id;
      doc.getElementById("saleCustName").value = r.customerName || ""; doc.getElementById("saleCustMobile").value = r.phone || "";
      doc.getElementById("saleCustAddr").value = `${r.address || ""}${r.pinCode ? " - " + r.pinCode : ""}`;
      doc.getElementById("payMode").value = (r.paymentMode || "").includes("UPI") ? "UPI / QR" : "COD";
      doc.getElementById("deliveryAmt").value = r.deliveryAmt || 0;
      const tbody = doc.getElementById("itemsBody"); tbody.innerHTML = "";
      const rows = (r.items && r.items.length) ? r.items : [{ desc: r.details || "Store Order", hsn: "8471", qty: 1, rate: r.amount || 0, disc: 0 }];
      rows.forEach(item => win.addRow(item));
      win.syncAllPrintAddrs(); win.calcSaleTotal();
    }
  };
  if (iframe.contentDocument?.readyState === "complete") applyFill();
  else iframe.addEventListener("load", applyFill, { once: true });
}

function switchView(v) {
  const isStore = v === "store", isAdminLogin = v === "adminLogin", isAdminDash = v === "adminDashboard", isAdmin = isAdminLogin || isAdminDash;
  $("servicesView").style.display = (!isStore && !isAdmin) ? "block" : "none";
  $("storeView").style.display = isStore ? "block" : "none";
  $("adminLoginView").style.display = isAdminLogin ? "block" : "none";
  $("adminDashboardView").style.display = isAdminDash ? "block" : "none";
  $("headerServicesBadge").style.display = (!isStore && !isAdmin) ? "flex" : "none";
  $("headerStoreBadge").style.display = isStore ? "inline-block" : "none";
  $("headerAdminBadge").style.display = isAdmin ? "inline-block" : "none";
  $("servicesDesktopNav").style.display = (!isStore && !isAdmin) ? "flex" : "none";
  $("storeHeaderActions").style.display = isStore ? "flex" : "none";
  $("adminHeaderActions").style.display = isAdmin ? "flex" : "none";
  $("adminLogoutBtn").style.display = isAdminDash ? "inline-flex" : "none";
  $("servicesMenuToggle").style.display = (!isStore && !isAdmin) ? "" : "none";
  if (isStore || isAdmin) closeDrawer();
  document.body.classList.toggle("store-mode", isStore);
  document.body.classList.toggle("admin-mode", isAdmin);
  $("topBarPill").innerText = isAdmin ? "🔐 NenoLap Full-Page Admin Workspace" : isStore ? "✓ Govt. MSME Certified Store • COD & UPI Available" : "✓ Govt. MSME Certified Enterprise";
  if (isAdminDash) populateAdminDashboard();
  scrollTo({ top: 0, behavior: "smooth" });
}

const serviceCard = s => `<div class="service-card"><div class="card-thumb"><img src="${escHtml(s.img || FALLBACK_IMG)}" alt="${escHtml(s.title)}" onerror="this.src=FALLBACK_IMG" /></div><div class="card-content"><div><h3>${escHtml(s.title)}</h3><p>${escHtml(s.desc)}</p></div><div class="card-actions"><button onclick="bookService('${String(s.bookingValue || s.title).replace(/'/g, "\\'")}')" class="btn btn-primary">Book Now</button><a href="tel:+${WA_NO}" class="btn btn-secondary">Call</a></div></div></div>`;
function renderServices() {
  $("laptopServicesGrid").innerHTML = services.filter(s => s.section === "laptop").map(serviceCard).join("");
  $("cctvServicesGrid").innerHTML = services.filter(s => s.section === "cctv").map(serviceCard).join("");
  $("bService").innerHTML = services.map(s => `<option value="${escHtml(s.bookingValue || s.title)}">${escHtml(s.title)}</option>`).join("");
  if (adminUnlocked) $("adminServicesTable").innerHTML = services.map(s => `<tr><td>${escHtml(s.section)}</td><td><strong>${escHtml(s.title)}</strong></td><td><button class="btn btn-secondary btn-sm" onclick="editServiceCard('${s.id}')">Edit</button> <button class="btn btn-danger btn-sm" onclick="deleteServiceCard('${s.id}')">Del</button></td></tr>`).join("");
}
function saveServiceCard(e) { e.preventDefault(); const id = $("editServiceId").value, img = $("uploadedServiceImageData").value || $("sImg").value.trim() || FALLBACK_IMG, item = { id: id || "srv-" + Date.now(), section: $("sSection").value, bookingValue: $("sTitle").value.trim(), title: $("sTitle").value.trim(), img, desc: $("sDesc").value.trim() }; if (id) services[services.findIndex(x => x.id === id)] = item; else services.push(item); saveAll(); resetServiceForm(); renderServices(); }
function editServiceCard(id) { const s = services.find(x => x.id === id); if (!s) return; $("editServiceId").value = s.id; $("sSection").value = s.section; $("sTitle").value = s.title; $("sImg").value = s.img?.startsWith("data:") ? "" : s.img; $("sDesc").value = s.desc; $("saveServiceBtn").innerText = "Update"; $("cancelServiceEditBtn").style.display = "inline-flex"; }
function deleteServiceCard(id) { if (confirm("Delete?")) { services = services.filter(x => x.id !== id); saveAll(); renderServices(); } }
function resetServiceForm() { $("adminServiceForm").reset(); $("editServiceId").value = ""; $("uploadedServiceImageData").value = ""; $("saveServiceBtn").innerText = "Add Service Card"; $("cancelServiceEditBtn").style.display = "none"; }

function buildCheckoutHTML(m) {
  return `<div class="cart-summary"><div class="summary-row"><span>Subtotal:</span><span id="${m}Sub">₹0</span></div><div class="summary-row"><span id="${m}DelLbl">Delivery:</span><span id="${m}Del">₹0</span></div><div class="summary-line"><span>Total:</span><span class="text-purple" id="${m}Tot">₹0</span></div><div class="free-delivery-banner" id="${m}Banner"></div></div><form onsubmit="submitOrder(event,'${m}')"><div class="payment-options" id="${m}PayOpts"><label class="payment-option-card"><input type="radio" name="${m}Pay" value="Cash on Delivery (COD)" checked onchange="updateCheckout('${m}')" /><span>💵 COD</span></label><label class="payment-option-card" id="${m}UpiLbl"><input type="radio" name="${m}Pay" value="UPI / Online Payment" onchange="updateCheckout('${m}')" /><span>📱 UPI</span></label></div><div class="upi-payment-box" id="${m}UpiBox"><div class="flex" style="align-items:flex-start"><div class="upi-qr-frame"><img id="${m}Qr" alt="QR" /></div><div style="flex:1"><div class="upi-id-pill" id="${m}UpiId"></div><div><strong id="${m}Payee"></strong> • <strong class="text-purple" id="${m}Amt"></strong></div><div class="flex mt-2"><button type="button" class="btn btn-secondary btn-sm" onclick="navigator.clipboard?.writeText(upiConfig.upiId||DEF_UPI.upiId)">Copy ID</button><a id="${m}Link" href="#" class="btn btn-primary btn-sm">Open UPI App</a></div></div></div><div class="form-group mt-2 mb-2"><label>UPI UTR / Ref No. (12-digit, Optional)</label><input type="text" id="${m}Utr" maxlength="20" placeholder="Enter 12-digit UTR after payment" /></div></div><div class="form-grid"><div class="form-group"><label>Name *</label><input type="text" id="${m}Name" required /></div><div class="form-group"><label>Phone *</label><input type="tel" id="${m}Phone" maxlength="10" pattern="[0-9]{10}" placeholder="10-digit mobile" required /></div><div class="form-group full"><label>Address *</label><textarea id="${m}Addr" rows="2" required></textarea></div><div class="form-group full"><label>PIN Code *</label><input type="text" id="${m}Pin" maxlength="6" pattern="[0-9]{6}" placeholder="e.g. 201206" oninput="checkOrderPin('${m}')" required /></div></div><div id="${m}PinMsg" class="pin-status mb-2"></div><div class="consent-box mb-3"><strong>Non Returnable Product</strong></div><button type="submit" class="btn btn-wa w-100 btn-lg">Confirm Order</button><div id="${m}WaBox" class="mt-2"></div></form>`;
}
$("buyNowCheckoutMount").innerHTML = buildCheckoutHTML("bn"); $("cartCheckoutMount").innerHTML = buildCheckoutHTML("cart");

const calcDelivery = (sub, mode) => sub <= 0 ? 0 : (deliveryConfig.freeDeliveryMin > 0 && sub >= deliveryConfig.freeDeliveryMin) ? 0 : (mode === "Cash on Delivery (COD)" ? +deliveryConfig.codCharge || 0 : 0);
function updateCheckout(m) {
  const sub = m === "bn" ? (quickBuyItem ? quickBuyItem.price * quickBuyItem.qty : 0) : cart.reduce((s, i) => s + i.price * i.qty, 0);
  const upiOn = upiConfig.enabled !== false; $(m + "UpiLbl").style.display = upiOn ? "flex" : "none"; $(m + "PayOpts").classList.toggle("single-col", !upiOn);
  const payMode = upiOn ? (document.querySelector(`input[name="${m}Pay"]:checked`)?.value || "Cash on Delivery (COD)") : "Cash on Delivery (COD)";
  const fee = calcDelivery(sub, payMode), tot = sub + fee; $(m + "Sub").innerText = fmtINR(sub); $(m + "Del").innerText = fee ? fmtINR(fee) : "FREE"; $(m + "Tot").innerText = fmtINR(tot);
  const min = +deliveryConfig.freeDeliveryMin || 0, b = $(m + "Banner"), ok = min <= 0 || sub >= min; b.className = "free-delivery-banner" + (ok ? " unlocked" : ""); b.innerText = ok ? "✓ FREE Delivery unlocked!" : `💡 Add ${fmtINR(min - sub)} more for FREE Delivery.`;
  const showUpi = upiOn && payMode === "UPI / Online Payment"; $(m + "UpiBox").classList.toggle("active", showUpi);
  if (showUpi) { const url = `upi://pay?pa=${encodeURIComponent(upiConfig.upiId || DEF_UPI.upiId)}&pn=${encodeURIComponent(upiConfig.payeeName || DEF_UPI.payeeName)}&am=${tot.toFixed(2)}&cu=INR`; $(m + "Qr").src = upiConfig.customQrImage || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`; $(m + "UpiId").innerText = upiConfig.upiId || DEF_UPI.upiId; $(m + "Payee").innerText = upiConfig.payeeName || DEF_UPI.payeeName; $(m + "Amt").innerText = fmtINR(tot); $(m + "Link").href = url; }
}

function showConfirmPopup({ title, subtitle, id, customerName, details, amount, paymentMode, waText }) {
  $("cpTitle").innerText = title;
  $("cpSubtitle").innerText = subtitle;
  $("cpDetails").innerHTML = `
    <div><strong>ID:</strong> <span class="text-purple">#${escHtml(id)}</span></div>
    <div><strong>Name:</strong> ${escHtml(customerName)}</div>
    <div><strong>Item / Service:</strong> ${escHtml(details)}</div>
    ${amount ? `<div><strong>Total:</strong> <strong>${fmtINR(amount)}</strong></div>` : ""}
    <div><strong>Mode:</strong> ${escHtml(paymentMode)}</div>
    <div style="margin-top:6px;font-size:.78rem;color:#64748b;">Apni ID save rakhein — "My Bookings / Orders" me status track kar sakte hain.</div>
  `;
  $("cpWaBtn").href = waShareUrl(waText);
  $("confirmPopupModal").classList.add("open");
}

function addCustomerRecord(d) {
  const flags = computeRiskFlags(d.phone, d.amount, d.paymentMode);
  const rec = { id: "NL-" + Date.now().toString().slice(-6), createdAt: Date.now(), dateDisplay: new Date().toLocaleString("en-IN"), normalizedPhone: normPhone(d.phone), status: "Pending", paymentStatus: d.paymentStatus || (String(d.paymentMode || "").includes("UPI") ? (d.utrRef ? "UTR Submitted" : "Unpaid") : "COD Due"), consentLockedAt: new Date().toLocaleString("en-IN"), riskFlags: flags, ...d };
  customerRecords.unshift(rec); setStore("nenolap_customer_records", customerRecords); setStore("nenolap_last_customer", { phone: d.phone });
  if (adminUnlocked) { renderAdminCustomerRecords(); renderAdminHome(); }
  return rec;
}

async function openCustomerHistoryModal() {
  const last = await getStore("nenolap_last_customer", null);
  if (last) {
    $("lookupPhone").value = last.phone || "";
    renderCustomerHistory(last.phone, "");
  }
  $("customerHistoryModal").classList.add("open");
}

// function openCustomerHistoryModal() { 
//   const last = getStore("nenolap_last_customer", null); 
//   if (last) { 
//     $("lookupPhone").value = last.phone || ""; 
//     renderCustomerHistory(last.phone, ""); 
//   } 
  
//   $("customerHistoryModal").classList.add("open"); 
// }
function searchCustomerHistory(e) { e.preventDefault(); renderCustomerHistory($("lookupPhone").value, $("lookupId").value); }
function renderCustomerHistory(phone, idq = "") {
  const tp = normPhone(phone), tq = idq.toUpperCase().trim(), list = customerRecords.filter(r => r.normalizedPhone === tp && (!tq || r.id.includes(tq)));
  $("customerHistoryResults").innerHTML = list.length ? list.map(r => {
    const badgeCls = r.status === "Completed" ? "completed" : (r.status === "Cancelled" ? "cancelled" : "pending");
    return `<div class="history-card ${r.type === 'Service' ? 'service-type' : ''}"><div class="flex-between mb-2"><strong>#${escHtml(r.id)} (${escHtml(r.type)})</strong><span class="record-badge ${badgeCls}">${escHtml(r.status)}</span></div><div>${escHtml(r.details)}</div>${r.cancelReason ? `<div style="margin-top:6px;font-size:.82rem;color:#b91c1c;font-weight:600;">Reason: ${escHtml(r.cancelReason)}</div>` : ""}<small class="text-muted">${escHtml(r.dateDisplay)} • ${r.amount ? fmtINR(r.amount) : escHtml(r.paymentMode)} • ${escHtml(r.paymentStatus || "")}</small></div>`;
  }).join("") : `<p class="text-center text-muted">No records found.</p>`;
}

function bookService(n) { $("bService").value = n; $("contact-booking").scrollIntoView({ behavior: "smooth" }); $("bName").focus(); }

function handleBooking(e) {
  e.preventDefault();
  if (!$("bConsent")?.checked) return alert("Please accept service terms.");
  const name = $("bName").value.trim(), phone = $("bPhone").value.trim(), service = $("bService").value, address = $("bAddress").value.trim(), pinCode = String($("bPin")?.value || "").replace(/\D/g, ""), notes = $("bNote").value.trim(), termsAcceptedAt = new Date().toLocaleString("en-IN");
  if (normPhone(phone).length !== 10) return alert("Kripya sahi 10-digit mobile number daalein.");
  if (pinCode.length !== 6) return alert("Kripya sahi 6-digit PIN code daalein.");
  const saved = addCustomerRecord({ type: "Service", customerName: name, phone, address, pinCode, details: service, amount: 0, paymentMode: "Doorstep Service", paymentStatus: "Not Applicable", notes, termsAcceptedAt, inspectionFeePolicy: "INR 350" });
  trackEvent("service_booking_submitted", { id: saved.id, service });
  sendToEmail(`Booking #${saved.id}`, { Name: name, Phone: phone, PIN: pinCode, Service: service, Address: address, InspectionFee: "INR 350", TermsAcceptedAt: termsAcceptedAt, Flags: (saved.riskFlags || []).join(", ") }, "serviceBookingSavedMsg");
  const waText = `NenoLap Booking #${saved.id}: ${service} (${name}, ${phone}, PIN ${pinCode})`;
  $("serviceWaShareBox").innerHTML = `<a href="${waShareUrl(waText)}" target="_blank" rel="noopener noreferrer" class="btn btn-wa w-100">Share on WhatsApp</a>`;
  e.target.reset();
  checkServicePin();

  showConfirmPopup({
    title: "Service Booking Confirmed!",
    subtitle: "Humari team jaldi hi aapse contact karegi.",
    id: saved.id,
    customerName: name,
    details: service,
    amount: 0,
    paymentMode: "Doorstep Service",
    waText
  });
}

const ytId = s => s.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/)?.[1] || s.trim();
function renderVideos() {
  $("repairVideosGrid").innerHTML = repairVideos.map(v => `<div class="service-card"><div class="card-thumb">${v.type === "youtube" ? `<iframe src="https://www.youtube.com/embed/${ytId(v.src)}" style="width:100%;height:100%;border:0;" allowfullscreen loading="lazy"></iframe>` : `<video controls preload="metadata" style="width:100%;height:100%;object-fit:cover;"><source src="${escHtml(v.src)}" type="video/mp4" /></video>`}</div><div class="card-content"><h3>${escHtml(v.title)}</h3></div></div>`).join("");
  if (adminUnlocked) $("adminVideosTable").innerHTML = repairVideos.map(v => `<tr><td>${escHtml(v.title)}</td><td>${escHtml(v.type)}</td><td>${escHtml(v.src)}</td><td><button class="btn btn-danger btn-sm" onclick="repairVideos=repairVideos.filter(x=>x.id!==${v.id});saveAll();renderVideos()">Del</button></td></tr>`).join("");
  setupAutoSlider("repairVideosGrid", repairVideos.length, 3, 4500);
}
function saveRepairVideo(e) { e.preventDefault(); repairVideos.unshift({ id: Date.now(), title: $("vidTitle").value.trim(), type: $("vidType").value, src: $("vidSrc").value.trim() }); saveAll(); e.target.reset(); closeModal("videoModal"); renderVideos(); }

function renderFeedbacks() {
  $("fbCountTag").innerText = `${feedbacks.length} Reviews`;
  const avg = feedbacks.length ? (feedbacks.reduce((s, f) => s + (+f.rating || 5), 0) / feedbacks.length) : 5;
  if ($("avgRatingBadge")) $("avgRatingBadge").innerHTML = `<span style="color:#f59e0b;">${renderStars(Math.round(avg))}</span> <span>${avg.toFixed(1)} / 5 (${feedbacks.length})</span>`;
  $("feedbackList").innerHTML = feedbacks.map(f => {
    const r = Math.max(1, Math.min(5, +f.rating || 5));
    return `<div class="history-card service-type"><div class="flex-between mb-2"><strong>${escHtml(f.name)}</strong><span style="color:#f59e0b;font-weight:700;">${renderStars(r)} <span style="color:#0f172a;font-size:.82rem;">(${r}/5)</span></span></div><p>${escHtml(f.text)}</p></div>`;
  }).join("");
  if (adminUnlocked) $("adminFeedbackTable").innerHTML = feedbacks.map(f => {
    const r = Math.max(1, Math.min(5, +f.rating || 5));
    return `<tr><td>${escHtml(f.name)}</td><td>${renderStars(r)} (${r}/5)</td><td>${escHtml(f.text)}</td><td><button class="btn btn-danger btn-sm" onclick="feedbacks=feedbacks.filter(x=>x.id!==${f.id});saveAll();renderFeedbacks()">Del</button></td></tr>`;
  }).join("");
}
function addFeedback(e) { e.preventDefault(); const rating = +$("fbRating").value; feedbacks.unshift({ id: Date.now(), name: $("fbName").value.trim(), service: $("fbService").value.trim(), rating, text: $("fbText").value.trim(), date: "Dec 2026" }); trackEvent("feedback_submitted", { rating }); saveAll(); e.target.reset(); $("fbMsg").innerText = "✓ Published!"; renderFeedbacks(); }

function renderGallery() {
  const grid = $("customerGalleryGrid");
  if (grid) {
    grid.innerHTML = customerGallery.length
      ? customerGallery.map(g => `<div class="gallery-card" onclick="openGalleryPhoto(${g.id})"><img src="${escHtml(g.img || FALLBACK_IMG)}" alt="${escHtml(g.caption)}" onerror="this.src=FALLBACK_IMG" /><div class="gallery-caption">${escHtml(g.caption)}</div></div>`).join("")
      : `<p class="text-muted">Abhi koi photo add nahi ki gayi hai.</p>`;
  }
  if (adminUnlocked && $("adminGalleryTable")) {
    $("adminGalleryTable").innerHTML = customerGallery.map(g => `<tr><td><img src="${escHtml(g.img || FALLBACK_IMG)}" style="width:56px;height:42px;object-fit:cover;border-radius:6px;" onerror="this.src=FALLBACK_IMG" /></td><td>${escHtml(g.caption)}</td><td><button class="btn btn-danger btn-sm" onclick="deleteGalleryPhoto(${g.id})">Del</button></td></tr>`).join("");
  }
  setupAutoSlider("customerGalleryGrid", customerGallery.length, 4, 2800);
}
function openGalleryPhoto(id) { const g = customerGallery.find(x => x.id === id); if (!g) return; $("galModalTitle").innerText = g.caption; $("galModalImg").src = g.img || FALLBACK_IMG; $("galleryModal").classList.add("open"); }
function saveGalleryPhoto(e) { e.preventDefault(); const caption = $("galCaption").value.trim(), img = $("uploadedGalleryImageData").value || $("galImg").value.trim() || FALLBACK_IMG; if (!caption) return; customerGallery.unshift({ id: Date.now(), caption, img }); saveAll(); e.target.reset(); $("uploadedGalleryImageData").value = ""; renderGallery(); }
function deleteGalleryPhoto(id) { if (!confirm("Delete this photo?")) return; customerGallery = customerGallery.filter(x => x.id !== id); saveAll(); renderGallery(); }

function filterCategory(c, b) { currentCategory = c; document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active")); b.classList.add("active"); renderProducts(); }
function renderProducts() {
  const q = $("searchInput").value.toLowerCase().trim(), sort = $("sortSelect").value;
  let list = products.filter(p => (currentCategory === "All" || p.category === currentCategory) && (p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)));
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price); if (sort === "price-desc") list.sort((a, b) => b.price - a.price); if (sort === "in-stock") list.sort((a, b) => (a.stock === "In Stock" ? -1 : 1) - (b.stock === "In Stock" ? -1 : 1));
  $("productGrid").innerHTML = list.map(p => { const d = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0, out = p.stock === "Out of Stock"; return `<div class="product-card">${d ? `<span class="badge-discount">${d}% OFF</span>` : ""}<span class="badge-stock ${out ? 'out' : ''}">${escHtml(p.stock)}</span><div class="product-img" onclick="openProductDetail(${p.id})"><img src="${escHtml(p.image || FALLBACK_IMG)}" alt="${escHtml(p.name)}" onerror="this.src=FALLBACK_IMG" /></div><div class="product-body"><div><div class="product-cat">${escHtml(p.category)}</div><h3 class="product-title">${escHtml(p.name)}</h3><p class="product-desc">${escHtml(p.desc)}</p></div><div><div class="price-row"><span class="price-current">${fmtINR(p.price)}</span>${p.oldPrice ? `<span class="price-old">${fmtINR(p.oldPrice)}</span>` : ""}</div><div class="product-actions"><button class="btn btn-primary" ${out ? 'disabled' : ''} onclick="addToCart(${p.id})">🛒 Add</button><button class="btn btn-wa" ${out ? 'disabled' : ''} onclick="openBuyNow(${p.id})">Buy Now</button></div></div></div></div>`; }).join("");
}
function openProductDetail(id) { const p = products.find(x => x.id === id); if (!p) return; $("pdTitle").innerText = p.name; $("productDetailBody").innerHTML = `<img src="${escHtml(p.image || FALLBACK_IMG)}" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px;margin-bottom:12px;" /><p class="mb-3">${escHtml(p.desc)}</p><div class="price-row"><span class="price-current">${fmtINR(p.price)}</span></div><div class="flex"><button class="btn btn-primary" style="flex:1" onclick="closeModal('productDetailModal');addToCart(${p.id})">🛒 Add to Cart</button><button class="btn btn-wa" style="flex:1" onclick="closeModal('productDetailModal');openBuyNow(${p.id})">Buy Now</button></div>`; $("productDetailModal").classList.add("open"); }

const updateCartBadge = () => $("cartCount").innerText = cart.reduce((s, i) => s + i.qty, 0);
function addToCart(id) { const p = products.find(x => x.id === id); if (!p || p.stock === "Out of Stock") return; const ex = cart.find(i => i.id === id); ex ? ex.qty++ : cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 }); saveAll(); updateCartBadge(); openCart(); }
function changeQty(id, d) { const i = cart.find(x => x.id === id); if (!i) return; i.qty += d; if (i.qty <= 0) cart = cart.filter(x => x.id !== id); saveAll(); updateCartBadge(); renderCart(); }
function clearCart() { cart = []; saveAll(); updateCartBadge(); renderCart(); }
function openCart() { renderCart(); $("cartModal").classList.add("open"); }
function renderCart() { const empty = !cart.length; $("clearCartBtn").style.display = empty ? "none" : "inline-flex"; $("cartCheckoutMount").style.display = empty ? "none" : "block"; $("cartItemsContainer").innerHTML = empty ? `<p class="text-center text-muted">Cart is empty.</p>` : cart.map(i => `<div class="cart-item"><div><strong>${escHtml(i.name)}</strong><div class="text-muted">${fmtINR(i.price)} × ${i.qty}</div></div><div class="qty-controls"><button class="qty-btn" onclick="changeQty(${i.id},-1)">-</button><strong>${i.qty}</strong><button class="qty-btn" onclick="changeQty(${i.id},1)">+</button></div></div>`).join(""); if (!empty) updateCheckout("cart"); }
function openBuyNow(id) { const p = products.find(x => x.id === id); if (!p) return; quickBuyItem = { id: p.id, name: p.name, price: p.price, qty: 1 }; $("buyNowProductInfo").innerHTML = `<strong>${escHtml(p.name)} — ${fmtINR(p.price)}</strong>`; updateCheckout("bn"); $("buyNowModal").classList.add("open"); }

function submitOrder(e, m) {
  e.preventDefault();
  const items = m === "bn" ? [quickBuyItem] : cart; if (!items.length) return;
  const payMode = upiConfig.enabled !== false ? (document.querySelector(`input[name="${m}Pay"]:checked`)?.value || "Cash on Delivery (COD)") : "Cash on Delivery (COD)";
  const name = $(m + "Name").value.trim(), phone = $(m + "Phone").value.trim(), addr = $(m + "Addr").value.trim(), pinCode = String($(m + "Pin")?.value || "").replace(/\D/g, ""), utrRef = ($(m + "Utr")?.value || "").trim();
  if (normPhone(phone).length !== 10) return alert("Kripya sahi 10-digit mobile number daalein.");
  if (pinCode.length !== 6) return alert("Kripya sahi 6-digit PIN code daalein.");
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0), del = calcDelivery(sub, payMode), tot = sub + del, summary = items.map(i => `${i.name} (x${i.qty})`).join(", ");
  if (payMode === "Cash on Delivery (COD)" && tot >= COD_ADVANCE_LIMIT && !confirm(`Order total ${fmtINR(tot)} hai (COD limit ${fmtINR(COD_ADVANCE_LIMIT)}+). Advance/confirmation ke saath COD order place karna hai?`)) return;
  const termsAcceptedAt = new Date().toLocaleString("en-IN");
  const saved = addCustomerRecord({ type: "Product", customerName: name, phone, address: addr, pinCode, utrRef, details: summary, items: items.map(i => ({ desc: i.name, hsn: "8471", qty: i.qty, rate: i.price, disc: 0 })), deliveryAmt: del, amount: tot, paymentMode: payMode, notes: utrRef ? `UTR: ${utrRef}` : "", termsAcceptedAt });
  trackEvent("purchase_order_placed", { id: saved.id, value: tot });
  sendToEmail(`Order #${saved.id}`, { Name: name, Phone: phone, PIN: pinCode, UTR: utrRef || "-", Items: summary, Total: fmtINR(tot), TermsAcceptedAt: termsAcceptedAt, Flags: (saved.riskFlags || []).join(", ") });
  const waText = `NenoLap Order #${saved.id}: ${summary} (${fmtINR(tot)}, PIN ${pinCode})`;

  if (m === "cart") {
    clearCart();
    closeModal("cartModal");
  } else {
    closeModal("buyNowModal");
  }

  showConfirmPopup({
    title: "Order Placed Successfully!",
    subtitle: "Aapka order confirm ho gaya hai.",
    id: saved.id,
    customerName: name,
    details: summary,
    amount: tot,
    paymentMode: payMode,
    waText
  });
}

function triggerHiddenAdminAccess() { location.hash = "admin"; switchView(adminUnlocked ? "adminDashboard" : "adminLogin"); }

function verifyAdmin(e) { 
  e.preventDefault(); 
  if ($("adminUsernameInput").value.trim() === adminUsername && $("adminPasswordInput").value === adminPassword) {
    adminUnlocked = true; 
    $("adminPasswordInput").value = ""; 
    console.log("Admin verification running...");
    switchView("adminDashboard"); 
  } 
  else {
    alert("Invalid credentials"); 
  }
}

document.getElementById("loginForm").addEventListener("submit", verifyAdmin);

function logoutAdmin() { adminUnlocked = false; switchView("adminLogin"); }
function switchAdminTab(tab, btn) { document.querySelectorAll(".stratify-tab-panel").forEach(p => p.classList.remove("active")); document.querySelectorAll(".stratify-nav-btn").forEach(b => b.classList.remove("active")); const panel = $("adminTab-" + tab); if (panel) panel.classList.add("active"); if (btn) btn.classList.add("active"); if (tab === "billing") ensureBillingIframeLoaded(false); }
function resetAdminWithRecoveryKey() { if ($("recoveryKeyInput").value.trim() !== adminRecoveryKey) return ($("forgotStatusMsg").innerText = "Invalid key"); adminUsername = DEF_USER; adminPassword = DEF_PASS; localStorage.setItem("nenolap_admin_username", DEF_USER); localStorage.setItem("nenolap_admin_password", DEF_PASS); $("forgotStatusMsg").innerText = "✓ Reset done!"; }

function populateAdminDashboard() {
  renderFlaggedPhones(); renderAdminHome(); renderAdminCustomerRecords(); renderServices(); renderVideos(); renderFeedbacks(); renderGallery(); renderAdminTable();
  $("newAdminUsernameInput").value = adminUsername; $("fbProjectIdInput").value = cloudConfig.firebaseProjectId || ""; $("gaMeasurementIdInput").value = cloudConfig.gaMeasurementId || "";
  $("codChargeInput").value = deliveryConfig.codCharge; $("freeDeliveryMinInput").value = deliveryConfig.freeDeliveryMin;
  $("upiEnabledCheckbox").checked = upiConfig.enabled !== false; $("upiIdInput").value = upiConfig.upiId || DEF_UPI.upiId; $("upiPayeeNameInput").value = upiConfig.payeeName || DEF_UPI.payeeName;
  toggleUpiFieldsState();
}

function renderAdminHome() {
  const total = customerRecords.length, pending = customerRecords.filter(r => r.status === "Pending").length, completed = customerRecords.filter(r => r.status === "Completed").length, cancelled = customerRecords.filter(r => r.status === "Cancelled").length;
  const revenue = customerRecords.filter(r => r.status !== "Cancelled").reduce((s, r) => s + (+r.amount || 0), 0);
  $("kpiTotalRecords").innerText = total; $("kpiPendingRecords").innerText = pending; $("kpiCompletedRecords").innerText = completed; if ($("kpiCancelledRecords")) $("kpiCancelledRecords").innerText = cancelled;
  $("kpiRevenue").innerText = fmtINR(revenue); $("sidebarPendingCount").innerText = `${pending} Pending`;
  const recent = customerRecords.slice(0, 3);
  $("stickyRecordsList").innerHTML = recent.length ? recent.map(r => `<div class="sticky-note-row"><span><strong>#${escHtml(r.id)}</strong> ${escHtml(r.customerName)}</span><span class="pill-tag ${r.status === "Completed" ? "pill-done" : (r.status === "Cancelled" ? "pill-urgent" : "pill-progress")}">${escHtml(r.status)}</span></div>`).join("") : `<div class="sticky-note-row"><span>No bookings yet</span></div>`;
  $("sidebarRecentToday").innerHTML = customerRecords.slice(0, 3).map(r => `<div class="stratify-recent-item" onclick="switchAdminTab('orders', document.querySelector('.stratify-nav-btn[data-tab=orders]'))">${escHtml(r.customerName)} — ${escHtml(r.type)}</div>`).join("") || `<div class="stratify-recent-item" style="color:#94a3b8;">No activity</div>`;
  $("sidebarRecentEarlier").innerHTML = customerRecords.slice(3, 5).map(r => `<div class="stratify-recent-item" onclick="switchAdminTab('orders', document.querySelector('.stratify-nav-btn[data-tab=orders]'))">${escHtml(r.customerName)} — ${escHtml(r.type)}</div>`).join("") || `<div class="stratify-recent-item" style="color:#94a3b8;">—</div>`;
  renderHomeTasks();
}

function renderHomeTasks(forcePendingFirst = false) {
  const q = ($("homeTaskSearch")?.value || "").toLowerCase().trim();
  let list = customerRecords.filter(r => !q || r.customerName.toLowerCase().includes(q) || r.details.toLowerCase().includes(q) || r.id.toLowerCase().includes(q));
  if (forcePendingFirst) list = [...list].sort((a, b) => (a.status === "Pending" ? -1 : 1) - (b.status === "Pending" ? -1 : 1));
  $("taskCountBadge").innerText = list.length;
  $("homeTasksList").innerHTML = list.slice(0, 6).map(r => `<div class="task-row"><div class="flex" style="gap:8px;"><span style="color:${r.status === "Pending" ? "#ef4444" : (r.status === "Cancelled" ? "#b91c1c" : "#16a34a")};font-weight:800;">●</span><strong>${escHtml(r.customerName)}</strong><span class="text-muted">${escHtml(r.details)}</span></div><div class="flex" style="gap:6px;"><span class="pill-tag ${r.status === "Completed" ? "pill-done" : "pill-urgent"}">${escHtml(r.status)}</span><span class="pill-tag pill-date">${escHtml(r.type)}</span>${r.status !== "Cancelled" ? `<button type="button" class="btn btn-secondary btn-sm" onclick="toggleRec('${r.id}')">Toggle</button><button type="button" class="btn btn-danger btn-sm" onclick="cancelRec('${r.id}')">Cancel</button>` : `<button type="button" class="btn btn-secondary btn-sm" onclick="reopenRec('${r.id}')">Reopen</button>`}</div></div>`).join("") || `<p class="text-muted" style="font-size:.84rem;">No matching tasks.</p>`;
}
function prioritizePendingTasks() { renderHomeTasks(true); }

function runAdminCommand(e) {
  e.preventDefault();
  const raw = ($("adminCommandInput").value || "").trim().toLowerCase(); if (!raw) return;
  if (raw.includes("bill") || raw.includes("inv")) switchAdminTab("billing", document.querySelector('.stratify-nav-btn[data-tab=billing]'));
  else if (raw.includes("order") || raw.includes("book")) switchAdminTab("orders", document.querySelector('.stratify-nav-btn[data-tab=orders]'));
  else if (raw.includes("prod")) switchAdminTab("products", document.querySelector('.stratify-nav-btn[data-tab=products]'));
  else if (raw.includes("serv")) switchAdminTab("services", document.querySelector('.stratify-nav-btn[data-tab=services]'));
  else if (raw.includes("set") || raw.includes("upi")) switchAdminTab("settings", document.querySelector('.stratify-nav-btn[data-tab=settings]'));
  else { switchAdminTab("orders", document.querySelector('.stratify-nav-btn[data-tab=orders]')); $("adminCustomerSearch").value = raw; renderAdminCustomerRecords(); }
  $("adminCommandInput").value = "";
}

function renderAdminCustomerRecords() {
  const q = ($("adminCustomerSearch").value || "").toLowerCase().trim(), tf = $("adminRecordTypeFilter").value;
  const list = customerRecords.filter(r => (tf === "All" || r.type === tf) && (!q || r.customerName.toLowerCase().includes(q) || r.phone.includes(q) || r.id.toLowerCase().includes(q)));
  $("adminRecordsSummaryBar").innerText = `Total: ${customerRecords.length} | Showing: ${list.length}`;
  $("adminCustomerRecordsTable").innerHTML = list.map(r => {
    const badgeCls = r.status === "Completed" ? "completed" : (r.status === "Cancelled" ? "cancelled" : "pending"), flags = Array.isArray(r.riskFlags) ? r.riskFlags : [], payStatus = r.paymentStatus || "Unpaid", payCls = payStatus === "Verified" ? "verified" : (payStatus === "Refunded" ? "refunded" : "");
    const waMsg = `Namaste ${r.customerName}, NenoLap booking/order #${r.id} (${r.details}) cancel kar diya gaya hai. Reason: ${r.cancelReason || "Out of stock / service unavailable"}.`;
    return `<tr><td>#${escHtml(r.id)}<br/><small>${escHtml(r.dateDisplay)}</small></td><td>${escHtml(r.customerName)}<br/>${escHtml(r.phone)}${flags.length ? `<br/>` + flags.map(f => `<span class="risk-pill ${f === 'FLAGGED_PHONE' ? 'high' : ''}">${escHtml(f)}</span>`).join("") : ""}</td><td>${escHtml(r.type)}</td><td>${escHtml(r.details)}${r.pinCode ? `<br/><small class="text-muted">PIN: ${escHtml(r.pinCode)}</small>` : ""}${r.utrRef ? `<br/><small class="text-cyan">UTR: ${escHtml(r.utrRef)}</small>` : ""}${r.cancelReason ? `<br/><small style="color:#b91c1c;">Reason: ${escHtml(r.cancelReason)}</small>` : ""}</td><td>${r.amount ? fmtINR(r.amount) : escHtml(r.paymentMode)}<br/><span class="pay-pill ${payCls}">${escHtml(payStatus)}</span></td><td><span class="record-badge ${badgeCls}">${escHtml(r.status)}</span></td><td><div class="flex" style="gap:4px;"><button type="button" class="btn btn-primary btn-sm" onclick="createBillFromRecord('${r.id}')">Bill</button><button type="button" class="btn btn-secondary btn-sm" onclick="setPaymentStatus('${r.id}','Verified')">Verify UPI</button><button type="button" class="btn btn-secondary btn-sm" onclick="setPaymentStatus('${r.id}','Refunded')">Refunded</button>${r.status !== "Cancelled" ? `<button type="button" class="btn btn-secondary btn-sm" onclick="toggleRec('${r.id}')">Complete</button><button type="button" class="btn btn-danger btn-sm" onclick="cancelRec('${r.id}')">Cancel</button>` : `<button type="button" class="btn btn-secondary btn-sm" onclick="reopenRec('${r.id}')">Reopen</button>`}<a href="${waShareUrl(waMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">WA</a><button type="button" class="btn btn-danger btn-sm" onclick="delRec('${r.id}')">Del</button></div></td></tr>`;
  }).join("");
}
const toggleRec = id => { const r = customerRecords.find(x => x.id === id); if (!r || r.status === "Cancelled") return; r.status = r.status === "Pending" ? "Completed" : "Pending"; setStore("nenolap_customer_records", customerRecords); renderAdminCustomerRecords(); renderAdminHome(); };
function cancelRec(id) { const r = customerRecords.find(x => x.id === id); if (!r) return; const reason = prompt("Cancellation reason likhein (e.g. Product Out of Stock / Technician Unavailable):", r.cancelReason || "Product out of stock"); if (reason === null) return; r.status = "Cancelled"; r.cancelReason = reason.trim() || "Service / product unavailable"; r.cancelledAt = new Date().toLocaleString("en-IN"); setStore("nenolap_customer_records", customerRecords); renderAdminCustomerRecords(); renderAdminHome(); }
function reopenRec(id) { const r = customerRecords.find(x => x.id === id); if (!r) return; r.status = "Pending"; delete r.cancelReason; delete r.cancelledAt; setStore("nenolap_customer_records", customerRecords); renderAdminCustomerRecords(); renderAdminHome(); }

const delRec = id => { 
  if (confirm("Delete?")) { 
    customerRecords = customerRecords.filter(x => x.id !== id); 
    setStore("nenolap_customer_records", customerRecords); 
    renderAdminCustomerRecords(); renderAdminHome(); 
  } 
};

function exportCustomerRecordsCSV() { if (!customerRecords.length) return; const cols = ["id", "dateDisplay", "type", "customerName", "phone", "address", "pinCode", "details", "amount", "paymentMode", "paymentStatus", "utrRef", "riskFlags", "status", "cancelReason", "termsAcceptedAt", "inspectionFeePolicy"]; const csv = [cols.join(","), ...customerRecords.map(r => cols.map(c => `"${String(Array.isArray(r[c]) ? r[c].join("|") : (r[c] || "")).replace(/"/g, '""')}"`).join(","))].join("\n"); const a = document.createElement("a"); a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv); a.download = "NenoLap_Customers.csv"; a.click(); }
function changeAdminCredentials() { const u = $("newAdminUsernameInput").value.trim(), p = $("newAdminPasswordInput").value, c = $("confirmAdminPasswordInput").value, rk = $("newRecoveryKeyInput").value.trim(); if (u.length < 4 || p.length < 8 || p !== c) return ($("credentialsStatusMsg").innerText = "Check username/password"); adminUsername = u; adminPassword = p; localStorage.setItem("nenolap_admin_username", u); localStorage.setItem("nenolap_admin_password", p); if (rk.length >= 6) { adminRecoveryKey = rk; localStorage.setItem("nenolap_admin_recovery_key", rk); } $("credentialsStatusMsg").innerText = "✓ Updated!"; }
const toggleUpiFieldsState = () => { const on = $("upiEnabledCheckbox").checked; $("upiConfigFieldsGrid").style.opacity = on ? "1" : ".5"; $("upiConfigFieldsGrid").querySelectorAll("input").forEach(i => i.disabled = !on); };
function saveUpiSettings() { const on = $("upiEnabledCheckbox").checked, uid = $("upiIdInput").value.trim(); if (on && !uid.includes("@")) return ($("upiSettingsMsg").innerText = "Invalid UPI ID"); upiConfig = { enabled: on, upiId: uid || DEF_UPI.upiId, payeeName: $("upiPayeeNameInput").value.trim() || DEF_UPI.payeeName, customQrImage: $("uploadedCustomQrData").value || "" }; saveAll(); updateCheckout("cart"); updateCheckout("bn"); $("upiSettingsMsg").innerText = "✓ Saved!"; }
function renderAdminTable() { $("adminProductTable").innerHTML = products.map(p => `<tr><td>${escHtml(p.name)}</td><td>${escHtml(p.category)}</td><td>${fmtINR(p.price)}</td><td>${escHtml(p.stock)}</td><td><button class="btn btn-secondary btn-sm" onclick="editProduct(${p.id})">Edit</button> <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id})">Del</button></td></tr>`).join(""); }
function saveProduct(e) { e.preventDefault(); const id = $("editProductId").value, item = { id: id ? +id : Date.now(), name: $("pName").value.trim(), category: $("pCategory").value, price: +$("pPrice").value, oldPrice: +$("pOldPrice").value || null, image: $("uploadedImageData").value || $("pImage").value.trim() || FALLBACK_IMG, stock: $("pStock").value, desc: $("pDesc").value.trim() }; if (id) products[products.findIndex(x => x.id === +id)] = item; else products.unshift(item); saveAll(); resetAdminForm(); renderAdminTable(); renderProducts(); }
function editProduct(id) { const p = products.find(x => x.id === id); if (!p) return; $("editProductId").value = p.id; $("pName").value = p.name; $("pCategory").value = p.category; $("pPrice").value = p.price; $("pOldPrice").value = p.oldPrice || ""; $("pImage").value = p.image?.startsWith("data:") ? "" : p.image; $("pStock").value = p.stock; $("pDesc").value = p.desc; $("saveProductBtn").innerText = "Update"; $("cancelEditBtn").style.display = "inline-flex"; }
function deleteProduct(id) { if (confirm("Delete?")) { products = products.filter(x => x.id !== id); saveAll(); renderAdminTable(); renderProducts(); } }
function resetAdminForm() { $("adminProductForm").reset(); $("editProductId").value = ""; $("uploadedImageData").value = ""; $("saveProductBtn").innerText = "Save Product"; $("cancelEditBtn").style.display = "none"; }
function resetDefaultProducts() { if (!confirm("Reset?")) return; services = [...defaultServices]; products = [...defaultProducts]; deliveryConfig = { ...DEF_DELIVERY }; upiConfig = { ...DEF_UPI }; cloudConfig = { ...DEF_CLOUD }; repairVideos = [...DEF_VIDEOS]; feedbacks = [...DEF_FEEDBACK]; customerGallery = [...DEF_GALLERY]; flaggedPhones = []; saveAll(); populateAdminDashboard(); renderServices(); renderProducts(); renderVideos(); renderFeedbacks(); renderGallery(); }

document.addEventListener("keydown", e => { if ((e.ctrlKey || e.altKey) && e.shiftKey && e.key.toLowerCase() === "a") { e.preventDefault(); triggerHiddenAdminAccess(); } });
if (location.hash === "#admin") setTimeout(triggerHiddenAdminAccess, 50);

// Page load hote hi pehle Firebase DB se sara data laayein, phir UI render karein
async function initApp() {
  // Pehle defaults dikha dein taaki page blank na lage
  renderServices(); renderProducts(); renderVideos(); renderFeedbacks(); renderGallery(); updateCartBadge();

  // Ab Firebase se real data fetch karein
  const [
    sCloud, sServices, sProducts, sCart, sRecords,
    sFlags, sDelivery, sUpi, sVideos, sFeedbacks, sGallery
  ] = await Promise.all([
    getStore("nenolap_cloud_config", {}),
    getStore("nenolap_services", [...defaultServices]),
    getStore("nenolap_products", [...defaultProducts]),
    getStore("nenolap_cart", []),
    getStore("nenolap_customer_records", []),
    getStore("nenolap_flagged_phones", []),
    getStore("nenolap_delivery_config", {}),
    getStore("nenolap_upi_config", {}),
    getStore("nenolap_videos", [...DEF_VIDEOS]),
    getStore("nenolap_feedbacks", [...DEF_FEEDBACK]),
    getStore("nenolap_customer_gallery", [...DEF_GALLERY])
  ]);

  cloudConfig = { ...DEF_CLOUD, ...sCloud };
  services = sServices;
  products = sProducts;
  cart = sCart;
  customerRecords = sRecords;
  flaggedPhones = sFlags;
  deliveryConfig = { ...DEF_DELIVERY, ...sDelivery };
  upiConfig = { ...DEF_UPI, ...sUpi };
  repairVideos = sVideos;
  feedbacks = sFeedbacks;
  customerGallery = sGallery;

  // DB ka data aane ke baad UI update karein
  renderServices(); renderProducts(); renderVideos(); renderFeedbacks(); renderGallery(); updateCartBadge();
  if (adminUnlocked) populateAdminDashboard();
}

initApp();

// HTML inline onclick/onsubmit ke liye functions ko global (window) banayein
window.switchAdminTab = switchAdminTab;
window.switchView = switchView;
window.triggerHiddenAdminAccess = triggerHiddenAdminAccess;
window.logoutAdmin = logoutAdmin;
window.verifyAdmin = verifyAdmin;
window.r9yMnTm4NSzvG9rrwjM2ec8xZgh1cafXH8 = r9yMnTm4NSzvG9rrwjM2ec8xZgh1cafXH8;

window.slideContainer = slideContainer;
window.toggleBookingTerms = toggleBookingTerms;
window.acceptTermsAndClose = acceptTermsAndClose;
window.checkServicePin = checkServicePin;
window.checkOrderPin = checkOrderPin;
window.flagPhoneNumber = flagPhoneNumber;
window.unflagPhoneNumber = unflagPhoneNumber;
window.setPaymentStatus = setPaymentStatus;
window.reloadBillingFrame = reloadBillingFrame;
window.printBillingFrame = printBillingFrame;
window.createBillFromRecord = createBillFromRecord;

window.saveServiceCard = saveServiceCard;
window.editServiceCard = editServiceCard;
window.deleteServiceCard = deleteServiceCard;
window.resetServiceForm = resetServiceForm;

window.updateCheckout = updateCheckout;
window.openCustomerHistoryModal = openCustomerHistoryModal;
window.searchCustomerHistory = searchCustomerHistory;
window.bookService = bookService;
window.handleBooking = handleBooking;

window.saveRepairVideo = saveRepairVideo;
window.addFeedback = addFeedback;
window.openGalleryPhoto = openGalleryPhoto;
window.saveGalleryPhoto = saveGalleryPhoto;
window.deleteGalleryPhoto = deleteGalleryPhoto;

window.filterCategory = filterCategory;
window.openProductDetail = openProductDetail;
window.addToCart = addToCart;
window.changeQty = changeQty;
window.clearCart = clearCart;
window.openCart = openCart;
window.openBuyNow = openBuyNow;
window.submitOrder = submitOrder;

window.renderHomeTasks = renderHomeTasks;
window.prioritizePendingTasks = prioritizePendingTasks;
window.runAdminCommand = runAdminCommand;
window.r9yMnTm4NSzvG9rrwjM2ec8xZgh1cafXH8 = r9yMnTm4NSzvG9rrwjM2ec8xZgh1cafXH8;
window.toggleRec = toggleRec;
window.cancelRec = cancelRec;
window.reopenRec = reopenRec;
window.delRec = delRec;
window.exportCustomerRecordsCSV = exportCustomerRecordsCSV;
window.changeAdminCredentials = changeAdminCredentials;
window.toggleUpiFieldsState = toggleUpiFieldsState;
window.saveUpiSettings = saveUpiSettings;
window.saveProduct = saveProduct;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.resetAdminForm = resetAdminForm;
window.resetDefaultProducts = resetDefaultProducts;
window.closeDrawer = closeDrawer;
window.closeModal = closeModal;
window.readFileToInput = readFileToInput;

// Admin auth bhi DB se load/save karne ke liye (optional, localStorage hatana ho toh)
async function loadAdminAuthFromDB() {
  const auth = await getStore("nenolap_admin_auth", null);
  if (auth) {
    adminUsername = auth.username || DEF_USER;
    adminPassword = auth.password || DEF_PASS;
    adminRecoveryKey = auth.recoveryKey || DEF_RECOVERY;
  }
}

async function saveAdminAuthToDB() {
  await setStore("nenolap_admin_auth", {
    username: adminUsername,
    password: adminPassword,
    recoveryKey: adminRecoveryKey
  });
}