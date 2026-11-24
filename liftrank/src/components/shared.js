export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

export function formatDate(dateString, options = { day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("es-PA", options).format(new Date(`${dateString}T12:00:00`));
}

export function weekRange(start) {
  const first = new Date(`${start}T12:00:00`);
  const end = new Date(`${start}T12:00:00`);
  end.setDate(end.getDate() + 6);
  const firstMonth = new Intl.DateTimeFormat("es-PA", { month: "long" }).format(first);
  const lastMonth = new Intl.DateTimeFormat("es-PA", { month: "long" }).format(end);
  return firstMonth === lastMonth
    ? `${first.getDate()} al ${end.getDate()} de ${lastMonth}`
    : `${formatDate(start)} al ${end.getDate()} de ${lastMonth}`;
}

export function showToast(message, isError = false) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.toggle("toast-error", isError);
  toast.classList.add("toast-visible");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove("toast-visible"), 2800);
}
