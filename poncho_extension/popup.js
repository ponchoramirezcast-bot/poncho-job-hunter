chrome.storage.local.get(["poncho_vacantes"], (res) => {
  const v = res.poncho_vacantes || [];
  document.getElementById("sT").textContent = v.length;
  document.getElementById("sS").textContent = v.filter(x => x.estado === "sin_aplicar").length;
  document.getElementById("sA").textContent = v.filter(x => x.estado === "aplicado").length;
  document.getElementById("sE").textContent = v.filter(x => x.estado === "entrevista").length;
});

document.getElementById("openPanel").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("panel.html") });
});
