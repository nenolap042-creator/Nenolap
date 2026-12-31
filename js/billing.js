import { db } from "./config.js"; // Path billing.html ke hisaab se sahi hona chahiye
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const STORAGE_KEY = "nenolap_job_records_v1";
const SALE_STORAGE_KEY = "nenolap_sale_records_v1";
const DATA_COLLECTION = "panelData";
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

let activeMode = "SERVICE", currentEditId = null, manualHideGst = false;
let jobRecordsCache = [];
let saleRecordsCache = [];

async function readStore(key, fallback = []) {
  try {
    const snap = await getDoc(doc(db, DATA_COLLECTION, key));
    if (!snap.exists()) return fallback;
    const val = snap.data()?.value;
    return Array.isArray(val) ? val : fallback;
  } catch (e) {
    console.error("Billing DB Read Error:", e);
    return fallback;
  }
}

async function writeStore(key, value) {
  try {
    await setDoc(doc(db, DATA_COLLECTION, key), { value });
  } catch (e) {
    console.error("Billing DB Save Error:", e);
  }
}

function getActiveKey() { return activeMode === "SERVICE" ? STORAGE_KEY : SALE_STORAGE_KEY; }
function getRecords(key = getActiveKey()) { return key === STORAGE_KEY ? jobRecordsCache : saleRecordsCache; }
function setRecordsCache(key, list) {
  if (key === STORAGE_KEY) jobRecordsCache = list;
  else saleRecordsCache = list;
}

function handleLogoError(img) {
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = "1";
  img.outerHTML = '<div style="font-size:28px;font-weight:900;color:#0f2557;line-height:1.1;">NENO<span style="color:#0284c7;">LAP</span><div style="font-size:11px;font-weight:700;color:#111;letter-spacing:1.5px;">LAPTOP REPAIR SERVICE</div></div>';
}
function syncPrintAddr(inputId, targetId) { const inp = document.getElementById(inputId), out = document.getElementById(targetId); if (inp && out) out.textContent = inp.value || ""; }
function syncAllPrintAddrs() { syncPrintAddr("address", "printAddress"); syncPrintAddr("saleCustAddr", "printSaleAddr"); }
function clearZero(el) { if (el.value === "0") el.value = ""; }
function normNum(el) { const raw = String(el.value ?? "").trim(); if (raw.length > 1 && raw.startsWith("0") && !raw.startsWith("0.")) el.value = raw.replace(/^0+(?=\d)/, "") || "0"; const n = parseFloat(el.value); return Number.isFinite(n) && n >= 0 ? n : 0; }

function switchMode(mode) {
  activeMode = mode;
  currentEditId = null;
  tabService.classList.toggle("active", mode === "SERVICE");
  tabSale.classList.toggle("active", mode === "SALE");
  jobSheet.classList.toggle("hidden-panel", mode !== "SERVICE");
  saleSheet.classList.toggle("hidden-panel", mode !== "SALE");
  serviceFilterBar.style.display = mode === "SERVICE" ? "flex" : "none";
  recordsTitle.firstChild.textContent = mode === "SERVICE" ? "Saved Customer Data & Service Records " : "Saved Product Sale Invoices ";
  populatePeriodFilters();
  renderRecords();
}
function applyPaperSize() { const isA5 = paperSize.value === "A5"; document.body.classList.toggle("print-a5", isA5); dynamicPageStyle.textContent = isA5 ? "@page { size: A5 portrait; margin: 5mm; }" : "@page { size: A4 portrait; margin: 8mm; }"; }
function isGstEnabled() { return billingType.value === "GST"; }
function toggleGstVisibility() { manualHideGst = !manualHideGst; if (!manualHideGst && !isGstEnabled()) billingType.value = "GST"; applyBillingMode(); }
function applyBillingMode() {
  const gst = isGstEnabled(), shouldHide = !gst || manualHideGst;
  document.body.classList.toggle("hide-gst", shouldHide);
  toggleGstBtn.textContent = shouldHide ? "Show GST" : "Hide GST";
  billModeBadge.textContent = gst ? "TAX INVOICE (GST)" : "ESTIMATE / NON-GST BILL";
  billModeBadge.classList.toggle("nogst", !gst);
  saleBillModeBadge.textContent = gst ? "TAX INVOICE (GST)" : "SALE BILL (NON-GST)";
  saleBillModeBadge.classList.toggle("nogst", !gst);
  companyLbl.textContent = (gst && !manualHideGst) ? "Company Name & GSTIN No.:" : "Company Name (Optional):";
  chargesLbl.textContent = (gst && !manualHideGst) ? "Charges (With GST):" : "Charges:";
  saleGstLbl.textContent = shouldHide ? "Reference" : "GSTIN";
  calcTotal();
  calcSaleTotal();
}
function openRecordsModal() { populatePeriodFilters(); renderRecords(); recordsModal.classList.add("open"); }
function closeRecordsModal() { recordsModal.classList.remove("open"); }
function handleBackdropClick(e) { if (e.target.id === "recordsModal") closeRecordsModal(); }
function onSearchInput() { renderRecords(); }

function calcTotal() {
  const sub = normNum(chgInspect) + normNum(chgService) + normNum(chgParts) + normNum(chgLabour);
  const rate = isGstEnabled() ? (+gstRate.value || 0) : 0;
  const tax = sub * (rate / 100), halfTax = tax / 2, total = sub + tax;
  subTotalAmt.textContent = sub.toFixed(2);
  cgstPct.textContent = (rate / 2).toFixed(rate % 2 === 0 ? 0 : 1);
  sgstPct.textContent = (rate / 2).toFixed(rate % 2 === 0 ? 0 : 1);
  cgstAmt.textContent = halfTax.toFixed(2);
  sgstAmt.textContent = halfTax.toFixed(2);
  totalAmt.textContent = total.toFixed(2);
  return { sub, rate, halfTax, total };
}
function addRow(d = {}) {
  const idx = itemsBody.children.length + 1, tr = document.createElement("tr");
  tr.innerHTML = `<td class="idx">${idx}</td><td><input type="text" class="desc" value="${d.desc || ""}" placeholder="Item name / model"></td><td><input type="text" class="hsn" value="${d.hsn || "8471"}"></td><td><input type="number" class="qty num" value="${d.qty ?? 1}" placeholder="0" inputmode="decimal" min="0" step="any" onfocus="clearZero(this)" oninput="calcSaleTotal()"></td><td><input type="number" class="rate num" value="${d.rate ?? ""}" placeholder="0" inputmode="decimal" min="0" step="any" onfocus="clearZero(this)" oninput="calcSaleTotal()"></td><td><input type="number" class="disc num" value="${d.disc ?? ""}" placeholder="0" inputmode="decimal" min="0" step="any" onfocus="clearZero(this)" oninput="calcSaleTotal()"></td><td class="num"><span class="lineTotal">0.00</span> <button type="button" class="btn btn-red no-print" onclick="delRow(this)">✕</button></td>`;
  itemsBody.appendChild(tr);
  calcSaleTotal();
}
function delRow(btn) {
  if (itemsBody.children.length <= 1) return;
  btn.closest("tr").remove();
  Array.from(itemsBody.children).forEach((tr, i) => tr.querySelector(".idx").textContent = i + 1);
  calcSaleTotal();
}
function calcSaleTotal() {
  let sub = 0;
  document.querySelectorAll("#itemsBody tr").forEach(tr => {
    const t = Math.max(0, normNum(tr.querySelector(".qty")) * normNum(tr.querySelector(".rate")) - normNum(tr.querySelector(".disc")));
    tr.querySelector(".lineTotal").textContent = t.toFixed(2);
    sub += t;
  });
  const del = normNum(deliveryAmt), rate = isGstEnabled() ? (+saleGstRate.value || 0) : 0;
  const tax = (sub + del) * (rate / 100), half = tax / 2, grand = sub + del + tax;
  saleSubAmt.textContent = sub.toFixed(2);
  sCgstPct.textContent = (rate / 2).toFixed(rate % 2 === 0 ? 0 : 1);
  sSgstPct.textContent = (rate / 2).toFixed(rate % 2 === 0 ? 0 : 1);
  sCgstAmt.textContent = half.toFixed(2);
  sSgstAmt.textContent = half.toFixed(2);
  saleGrandAmt.textContent = grand.toFixed(2);
  return { sub, del, rate, half, grand };
}

function populatePeriodFilters() {
  const records = getRecords(STORAGE_KEY), prevYear = filterYear.value || "ALL", prevMonth = filterMonth.value || "ALL";
  const years = Array.from(new Set(records.map(r => String(r.date || "").slice(0, 4)).filter(Boolean))).sort().reverse();
  filterYear.innerHTML = '<option value="ALL">All Years</option>' + years.map(y => `<option value="${y}">${y}</option>`).join("");
  filterYear.value = years.includes(prevYear) ? prevYear : "ALL";
  const months = Array.from(new Set(records.filter(r => filterYear.value === "ALL" || String(r.date || "").startsWith(filterYear.value + "-")).map(r => String(r.date || "").slice(5, 7)).filter(Boolean))).sort();
  filterMonth.innerHTML = '<option value="ALL">All Months</option>' + months.map(m => `<option value="${m}">${MONTH_NAMES[Number(m) - 1] || m} (${m})</option>`).join("");
  filterMonth.value = months.includes(prevMonth) ? prevMonth : "ALL";
}
function onPeriodFilterChange() { populatePeriodFilters(); renderRecords(); }
function resetFilters() { searchBox.value = ""; filterYear.value = "ALL"; filterMonth.value = "ALL"; filterBillType.value = "ALL"; populatePeriodFilters(); renderRecords(); }

function getFilteredRecords(overrideBillType = null) {
  const q = (searchBox.value || "").toLowerCase(), records = getRecords();
  if (activeMode === "SERVICE") {
    const y = filterYear?.value || "ALL", m = filterMonth?.value || "ALL", t = overrideBillType || (filterBillType?.value || "ALL");
    return records.filter(r => {
      const rt = r.billingType === "NON_GST" ? "NON_GST" : "GST";
      return (r.custName + " " + r.mobile + " " + r.rma + " " + r.sn + " " + rt).toLowerCase().includes(q)
        && (y === "ALL" || String(r.date || "").startsWith(y + "-"))
        && (m === "ALL" || String(r.date || "").slice(5, 7) === m)
        && (t === "ALL" || rt === t);
    });
  }
  return records.filter(r => (r.invNo + " " + r.custName + " " + r.custMobile).toLowerCase().includes(q));
}

function getFormData() {
  const w = document.querySelector('input[name="warranty"]:checked'), calc = calcTotal();
  return {
    id: currentEditId || Date.now().toString(), billingType: billingType.value, paperSize: paperSize.value, manualHideGst,
    gstRate: calc.rate, subtotal: calc.sub, cgstAmt: calc.halfTax, sgstAmt: calc.halfTax,
    product: product.value, date: date.value, time: time.value, branch: branch.value, custName: custName.value,
    company: company.value, phone: phone.value, mobile: mobile.value, address: address.value, email: email.value,
    zip: zip.value, model: model.value, purchaseDate: purchaseDate.value, rma: rma.value, sn: sn.value,
    warrantyExp: warrantyExp.value, warranty: w ? w.value : "Out of Warranty", receivedBy: receivedBy.value,
    accCPU: accCPU.checked, accHDD: accHDD.checked, accRAM: accRAM.checked, accBat: accBat.checked,
    specNotChecked: specNotChecked.checked, accOther: accOther.value, osInfo: osInfo.value, issue: issue.value,
    diagnosis: diagnosis.value, diagnosedBy: diagnosedBy.value, actionTaken: actionTaken.value, actionBy: actionBy.value,
    startTime: startTime.value, finishTime: finishTime.value, chgInspect: chgInspect.value, chgService: chgService.value,
    chgParts: chgParts.value, chgLabour: chgLabour.value, total: calc.total, sparePart: sparePart.value,
    ack1: ack1.checked, ack2: ack2.checked, ack3: ack3.checked, deliveredBy: deliveredBy.value,
    status: status.value, deliveryDate: deliveryDate.value
  };
}
function getSaleData() {
  const calc = calcSaleTotal();
  const items = Array.from(document.querySelectorAll("#itemsBody tr")).map(tr => ({
    desc: tr.querySelector(".desc").value, hsn: tr.querySelector(".hsn").value,
    qty: normNum(tr.querySelector(".qty")), rate: normNum(tr.querySelector(".rate")), disc: normNum(tr.querySelector(".disc"))
  }));
  return {
    id: currentEditId || Date.now().toString(), billingType: billingType.value, paperSize: paperSize.value,
    invNo: invNo.value, invDate: invDate.value, payMode: payMode.value, custName: saleCustName.value.trim(),
    custMobile: saleCustMobile.value, custGst: saleCustGst.value, custAddr: saleCustAddr.value,
    orderRef: orderRef.value, dispatchBy: dispatchBy.value, remarks: remarks.value, terms: terms.value,
    deliveryAmt: calc.del, gstRate: calc.rate, total: calc.grand, items
  };
}

async function saveRecord() {
  const key = getActiveKey();
  const records = [...getRecords(key)];
  let data;
  if (activeMode === "SERVICE") {
    data = getFormData();
    if (!data.custName.trim()) return alert("Please enter Customer Name.");
    footRma.textContent = data.rma;
    footSn.textContent = data.sn;
  } else {
    data = getSaleData();
    if (!data.custName) return alert("Please enter Customer Name.");
  }
  const idx = records.findIndex(r => r.id === data.id);
  if (idx >= 0) records[idx] = data;
  else records.unshift(data);
  setRecordsCache(key, records);
  await writeStore(key, records);
  currentEditId = data.id;
  populatePeriodFilters();
  renderRecords();
  alert("Record Saved to DB Successfully!");
}

async function deleteRecord(id) {
  if (!confirm("Delete this record?")) return;
  const key = getActiveKey();
  const records = getRecords(key).filter(r => r.id !== id);
  setRecordsCache(key, records);
  await writeStore(key, records);
  if (currentEditId === id) currentEditId = null;
  populatePeriodFilters();
  renderRecords();
}

function loadFormData(d) {
  currentEditId = d.id; billingType.value = d.billingType || "GST"; paperSize.value = d.paperSize || "A4";
  manualHideGst = !!d.manualHideGst; gstRate.value = String(d.gstRate ?? 18); product.value = d.product || "";
  date.value = d.date || ""; time.value = d.time || ""; branch.value = d.branch || ""; custName.value = d.custName || "";
  company.value = d.company || ""; phone.value = d.phone || ""; mobile.value = d.mobile || ""; address.value = d.address || "";
  email.value = d.email || ""; zip.value = d.zip || ""; model.value = d.model || ""; purchaseDate.value = d.purchaseDate || "";
  rma.value = d.rma || ""; sn.value = d.sn || ""; warrantyExp.value = d.warrantyExp || "";
  document.querySelectorAll('input[name="warranty"]').forEach(r => r.checked = (r.value === d.warranty));
  receivedBy.value = d.receivedBy || ""; accCPU.checked = !!d.accCPU; accHDD.checked = !!d.accHDD; accRAM.checked = !!d.accRAM;
  accBat.checked = !!d.accBat; specNotChecked.checked = !!d.specNotChecked; accOther.value = d.accOther || "";
  osInfo.value = d.osInfo || ""; issue.value = d.issue || ""; diagnosis.value = d.diagnosis || "";
  diagnosedBy.value = d.diagnosedBy || ""; actionTaken.value = d.actionTaken || ""; actionBy.value = d.actionBy || "";
  startTime.value = d.startTime || ""; finishTime.value = d.finishTime || ""; chgInspect.value = d.chgInspect || "";
  chgService.value = d.chgService || ""; chgParts.value = d.chgParts || ""; chgLabour.value = d.chgLabour || "";
  sparePart.value = d.sparePart || ""; ack1.checked = !!d.ack1; ack2.checked = !!d.ack2; ack3.checked = !!d.ack3;
  deliveredBy.value = d.deliveredBy || ""; status.value = d.status || "PENDING"; deliveryDate.value = d.deliveryDate || "";
  footRma.textContent = d.rma || ""; footSn.textContent = d.sn || "";
  syncAllPrintAddrs(); applyPaperSize(); applyBillingMode(); closeRecordsModal();
}
function loadSaleData(r) {
  currentEditId = r.id; billingType.value = r.billingType || "GST"; paperSize.value = r.paperSize || "A4";
  invNo.value = r.invNo || ""; invDate.value = r.invDate || ""; payMode.value = r.payMode || "UPI / QR";
  saleCustName.value = r.custName || ""; saleCustMobile.value = r.custMobile || ""; saleCustGst.value = r.custGst || "";
  saleCustAddr.value = r.custAddr || ""; orderRef.value = r.orderRef || ""; dispatchBy.value = r.dispatchBy || "";
  remarks.value = r.remarks || ""; terms.value = r.terms || ""; deliveryAmt.value = r.deliveryAmt || "";
  saleGstRate.value = String(r.gstRate ?? 18); itemsBody.innerHTML = "";
  (r.items && r.items.length ? r.items : [{}]).forEach(addRow);
  syncAllPrintAddrs(); applyPaperSize(); applyBillingMode(); closeRecordsModal();
}
function loadById(id) { const found = getRecords().find(r => r.id === id); if (!found) return; activeMode === "SERVICE" ? loadFormData(found) : loadSaleData(found); }

function updateSummary(records) {
  const gstRows = records.filter(r => r.billingType !== "NON_GST"), nonGstRows = records.filter(r => r.billingType === "NON_GST");
  const sumAmt = arr => arr.reduce((acc, r) => acc + Number(r.total || 0), 0);
  sumTotalCount.textContent = `${records.length} Bills`; sumTotalAmt.textContent = `₹${sumAmt(records).toFixed(2)}`;
  sumGstCount.textContent = `${gstRows.length} Bills`; sumGstAmt.textContent = `₹${sumAmt(gstRows).toFixed(2)}`;
  sumNonGstCount.textContent = `${nonGstRows.length} Bills`; sumNonGstAmt.textContent = `₹${sumAmt(nonGstRows).toFixed(2)}`;
}
function renderRecords() {
  const allRecords = getRecords(), filtered = getFilteredRecords();
  recordCount.textContent = filtered.length; btnRecordCount.textContent = allRecords.length; updateSummary(filtered);
  recordsList.innerHTML = !filtered.length
    ? '<div style="padding:10px; color:#777; font-size:13px;">No saved records found for selected filter.</div>'
    : activeMode === "SERVICE"
      ? filtered.map(r => `<div class="record-item"><div><strong>${r.custName}</strong> (${r.mobile || "No Mob"}) | <span style="color:#555;">${r.date || "-"}</span> | <span style="padding:1px 6px; border-radius:3px; font-size:11px; background:${r.billingType === "NON_GST" ? "#eee" : "#e6f2ff"}; color:${r.billingType === "NON_GST" ? "#333" : "#0055aa"}; font-weight:bold;">${r.billingType === "NON_GST" ? "NON-GST" : "GST"}</span> | RMA: <b>${r.rma || "-"}</b> | ₹${Number(r.total || 0).toFixed(2)} | <span style="color:${r.status === "DELIVERED" ? "green" : "#d65a00"}; font-weight:bold;">${r.status}</span></div><div><button class="btn btn-blue" style="padding:4px 8px; font-size:11px;" onclick='loadById("${r.id}")'>Open / Print</button> <button class="btn btn-red" onclick='deleteRecord("${r.id}")'>Delete</button></div></div>`).join("")
      : filtered.map(r => `<div class="record-item"><div><strong>${r.invNo || "-"}</strong> | ${r.custName} (${r.custMobile || "-"}) | ${r.invDate || "-"} | ₹${Number(r.total || 0).toFixed(2)}</div><div><button class="btn btn-blue" style="padding:4px 8px; font-size:11px;" onclick='loadById("${r.id}")'>Open</button> <button class="btn btn-red" onclick='deleteRecord("${r.id}")'>Delete</button></div></div>`).join("");
}

function downloadCSVRows(records, filename) {
  if (!records?.length) return alert("Export karne ke liye koi record nahi hai.");
  const headers = activeMode === "SERVICE"
    ? ["Date", "Time", "Bill Type", "Customer Name", "Mobile", "RMA", "Serial No", "Total (INR)", "Status"]
    : ["Invoice No", "Date", "Bill Type", "Customer Name", "Mobile", "Payment", "Total (INR)"];
  const esc = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const rows = records.map(r => activeMode === "SERVICE"
    ? [r.date, r.time, r.billingType || "GST", r.custName, r.mobile, r.rma, r.sn, Number(r.total || 0).toFixed(2), r.status].map(esc).join(",")
    : [r.invNo, r.invDate, r.billingType || "GST", r.custName, r.custMobile, r.payMode, Number(r.total || 0).toFixed(2)].map(esc).join(","));
  const blob = new Blob([[headers.map(esc).join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}
function exportFilteredCSV() { downloadCSVRows(getFilteredRecords(), `nenolap_${activeMode.toLowerCase()}_filtered.csv`); }
function exportByTypeCSV(billType) { downloadCSVRows(getFilteredRecords(billType), `nenolap_${activeMode.toLowerCase()}_${billType.toLowerCase()}.csv`); }
function exportJSON() {
  const records = getRecords();
  if (!records.length) return alert("Backup karne ke liye koi record nahi hai.");
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = `nenolap_${activeMode.toLowerCase()}_backup_${new Date().toISOString().slice(0, 10)}.json`; a.click();
}
function importJSON(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported)) return alert("Invalid backup file.");
      const key = getActiveKey(), map = new Map(getRecords(key).map(r => [r.id, r]));
      imported.forEach(r => { if (r && r.id) map.set(r.id, r); });
      const merged = Array.from(map.values());
      setRecordsCache(key, merged);
      await writeStore(key, merged);
      populatePeriodFilters();
      renderRecords();
      alert(`Restore complete! Total records in DB: ${merged.length}`);
    } catch {
      alert("JSON file read nahi ho saki.");
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

function newForm() {
  currentEditId = null;
  const today = new Date().toISOString().split("T")[0];
  if (activeMode === "SERVICE") {
    document.querySelectorAll('#jobSheet input[type="text"], #jobSheet input[type="email"], #jobSheet textarea').forEach(el => el.value = "");
    document.querySelectorAll('#jobSheet input[type="number"]').forEach(el => el.value = "");
    document.querySelectorAll('#jobSheet input[type="checkbox"]').forEach(el => el.checked = false);
    product.value = "NOTEBOOK / LAPTOP"; date.value = today; status.value = "PENDING";
    footRma.textContent = ""; footSn.textContent = ""; calcTotal();
  } else {
    const n = getRecords(SALE_STORAGE_KEY).length + 1;
    invNo.value = `NL-INV-${String(n).padStart(3, "0")}`; invDate.value = today;
    ["saleCustName", "saleCustMobile", "saleCustGst", "saleCustAddr", "orderRef", "dispatchBy", "remarks", "deliveryAmt"].forEach(id => document.getElementById(id).value = "");
    itemsBody.innerHTML = ""; addRow();
  }
  syncAllPrintAddrs();
  applyBillingMode();
}

window.addEventListener("beforeprint", syncAllPrintAddrs);
rma?.addEventListener("input", () => footRma.textContent = rma.value);
sn?.addEventListener("input", () => footSn.textContent = sn.value);

async function initBilling() {
  const [jobs, sales] = await Promise.all([
    readStore(STORAGE_KEY, []),
    readStore(SALE_STORAGE_KEY, [])
  ]);
  jobRecordsCache = jobs;
  saleRecordsCache = sales;
  addRow({ desc: "Laptop Charger / Accessory", hsn: "8504", qty: 1, rate: "", disc: "" });
  syncAllPrintAddrs();
  populatePeriodFilters();
  renderRecords();
  applyPaperSize();
  applyBillingMode();
}

initBilling();

// Global exports for inline HTML handlers
window.switchMode = switchMode;
window.applyPaperSize = applyPaperSize;
window.toggleGstVisibility = toggleGstVisibility;
window.openRecordsModal = openRecordsModal;
window.closeRecordsModal = closeRecordsModal;
window.handleBackdropClick = handleBackdropClick;
window.onSearchInput = onSearchInput;
window.calcTotal = calcTotal;
window.addRow = addRow;
window.delRow = delRow;
window.calcSaleTotal = calcSaleTotal;
window.onPeriodFilterChange = onPeriodFilterChange;
window.resetFilters = resetFilters;
window.saveRecord = saveRecord;
window.deleteRecord = deleteRecord;
window.loadById = loadById;
window.exportFilteredCSV = exportFilteredCSV;
window.exportByTypeCSV = exportByTypeCSV;
window.exportJSON = exportJSON;
window.importJSON = importJSON;
window.newForm = newForm;
window.syncAllPrintAddrs = syncAllPrintAddrs;
window.handleLogoError = handleLogoError;