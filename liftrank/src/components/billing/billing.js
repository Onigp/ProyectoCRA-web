import { escapeHTML } from "../shared.js";

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export function renderBilling(state) {
  const pending = state.billingItems.filter((item) => item.status === "pending").length;
  const paidTotal = state.billingItems.filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.amount, 0);
  return `<section class="page-heading"><div><p class="eyebrow">COACH <span> / COBROS</span></p>
    <h1>Cobros claros,<br><span>sin perseguir.</span></h1>
    <p class="heading-copy">Seguimiento manual de pagos. Sin pasarela ni cargos reales.</p></div>
    <span class="demo-label">DEMO · SIN COBROS REALES</span></section>
    <section class="billing-summary">
      <article class="stat-card"><span class="stat-label">PAGADO ESTE MES</span><strong>${money(paidTotal)}</strong><small>registro de demostración</small></article>
      <article class="stat-card stat-next"><span class="stat-label">PENDIENTES</span><strong>${pending}</strong><small>atletas por recordar</small></article>
    </section>
    <section class="roster-panel"><header class="panel-heading"><div><p class="eyebrow">NOVIEMBRE 2026</p><h2>Seguimiento mensual</h2></div></header>
      <div class="billing-list">${state.billingItems.map((item) => `<article class="billing-row">
        <div class="athlete-cell"><span class="avatar">${escapeHTML(item.athleteName.split(" ").map((word) => word[0]).slice(0, 2).join(""))}</span>
          <div><strong>${escapeHTML(item.athleteName)}</strong><small>${escapeHTML(item.month)}</small></div></div>
        <strong class="billing-amount">${money(item.amount)}</strong>
        <span class="badge ${item.status === "paid" ? "badge-published" : "badge-alert"}"><span class="badge-dot"></span>${item.status === "paid" ? "PAGADO" : "PENDIENTE"}</span>
        <div class="billing-actions">${item.status === "pending"
          ? `<button class="button button-quiet" data-action="remind-billing" data-billing="${escapeHTML(item.id)}">${item.reminderSent ? "RECORDATORIO ENVIADO" : "RECORDAR MANUALMENTE"}</button><button class="button button-dark" data-action="mark-paid" data-billing="${escapeHTML(item.id)}">MARCAR PAGADO</button>`
          : `<span class="billing-paid-note">Registrado manualmente</span>`}</div>
      </article>`).join("")}</div>
    </section>
    <section class="pricing-section"><header class="panel-heading"><div><p class="eyebrow">PRECIOS DE DEMOSTRACIÓN</p><h2>Planes propuestos <span>· no finales</span></h2></div></header>
      <div class="pricing-grid">${state.pricingTiers.map((tier) => `<article class="pricing-card ${state.selectedTierId === tier.id ? "pricing-selected" : ""}">
        ${state.selectedTierId === tier.id ? '<span class="pricing-current">SELECCIONADO</span>' : ""}
        <p class="eyebrow">${escapeHTML(tier.name.toUpperCase())}</p><strong>${money(tier.price)}<small>${tier.price ? "/ mes" : ""}</small></strong>
        <p>${escapeHTML(tier.description)}</p><span class="tier-limit">Hasta ${tier.athleteLimit} atletas</span>
        <ul>${tier.features.map((feature) => `<li>${escapeHTML(feature)}</li>`).join("")}</ul>
        <button class="button ${state.selectedTierId === tier.id ? "button-complete" : "button-dark"}" data-action="select-tier" data-tier="${escapeHTML(tier.id)}">${state.selectedTierId === tier.id ? "PLAN ACTUAL" : "PROBAR ESTE PLAN"}</button>
      </article>`).join("")}</div>
      <p class="form-note">Selector de demostración: no se procesa ningún pago y los precios pueden cambiar.</p>
    </section>`;
}
