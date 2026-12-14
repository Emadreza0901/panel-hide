const API = "";
const $ = (id) => document.getElementById(id);
let authMode = "login";
let currentUser = null;
let maxConfigs = 100;
let currentSubscriptionUrl = "";

async function api(path, options = {}) {
  const response = await fetch(API + path, {
    credentials: "same-origin",
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "ارتباط با سرور ناموفق بود.");
  return data;
}
function message(id, text, success = false) {
  const el = $(id); el.textContent = text; el.classList.toggle("success", success);
}
function setMode(mode) {
  authMode = mode;
  document.querySelectorAll(".auth-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));
  $("auth-title").textContent = mode === "login" ? "خوش برگشتی" : "ساخت حساب جدید";
  $("auth-subtitle").textContent = mode === "login" ? "برای ورود به پنل، اطلاعاتت را وارد کن." : "برای شروع، ایمیل و یک رمز امن بساز.";
  $("auth-submit").querySelector("span").textContent = mode === "login" ? "ورود به حساب" : "ایجاد حساب";
  $("password-hint").textContent = mode === "login" ? "رمز عبورت را وارد کن." : "رمز عبور باید حداقل ۱۲ کاراکتر باشد.";
  $("password").autocomplete = mode === "login" ? "current-password" : "new-password";
  message("auth-message", "");
}
function showDashboard(user, me) {
  currentUser = user;
  maxConfigs = me?.max_configurations || 100;
  $("auth-view").classList.add("hidden");
  $("dashboard-view").classList.remove("hidden");
  $("side-email").textContent = user.email;
  $("welcome-text").textContent = "سلام! حساب " + user.email + " آماده استفاده است.";
  $("config-max").textContent = maxConfigs.toLocaleString("fa-IR");
  updateCount(me?.configurations_count || 0);
  loadConfigs();
}
function updateCount(count) {
  $("config-count").textContent = Number(count).toLocaleString("fa-IR");
  $("config-limit").textContent = Number(count).toLocaleString("fa-IR") + " / " + maxConfigs.toLocaleString("fa-IR");
}
function showAuth() {
  currentUser = null;
  $("dashboard-view").classList.add("hidden");
  $("auth-view").classList.remove("hidden");
}
async function checkSession() {
  try {
    const me = await api("/api/me");
    showDashboard(me.user, me);
  } catch { showAuth(); }
}
async function loadConfigs() {
  try {
    const data = await api("/api/configs");
    const list = $("config-list");
    list.replaceChildren();
    updateCount(data.configurations.length);
    if (!data.configurations.length) {
      const empty = document.createElement("div"); empty.className = "empty-state"; empty.textContent = "هنوز کانفیگی ذخیره نکرده‌ای."; list.append(empty); return;
    }
    for (const config of data.configurations) {
      const item = document.createElement("div"); item.className = "config-item";
      const info = document.createElement("div");
      const name = document.createElement("strong"); name.textContent = config.name;
      const date = document.createElement("small"); date.textContent = "ذخیره‌شده · " + new Date(config.created_at * 1000).toLocaleDateString("fa-IR");
      info.append(name, date);
      const del = document.createElement("button"); del.type = "button"; del.textContent = "حذف";
      del.addEventListener("click", async () => {
        if (!confirm("این کانفیگ حذف شود؟")) return;
        try { await api("/api/configs/" + encodeURIComponent(config.id), { method: "DELETE" }); loadConfigs(); }
        catch (error) { alert(error.message); }
      });
      item.append(info, del); list.append(item);
    }
  } catch (error) { message("config-message", error.message); }
}
function navigate(page) {
  ["overview", "configs", "subscription"].forEach((name) => {
    $("page-" + name).classList.toggle("hidden", name !== page);
  });
  document.querySelectorAll(".side-link").forEach((link) => link.classList.toggle("active", link.dataset.page === page));
  $("page-title").textContent = ({ overview: "نمای کلی", configs: "کانفیگ‌های من", subscription: "اشتراک من" })[page];
  if (page === "configs") loadConfigs();
}
document.querySelectorAll(".auth-tab").forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));
$("toggle-password").addEventListener("click", () => {
  const input = $("password"); input.type = input.type === "password" ? "text" : "password";
  $("toggle-password").textContent = input.type === "password" ? "نمایش" : "پنهان";
});
$("auth-form").addEventListener("submit", async (event) => {
  event.preventDefault(); message("auth-message", "");
  const button = $("auth-submit"); button.disabled = true;
  try {
    const result = await api(authMode === "login" ? "/api/login" : "/api/register", {
      method: "POST",
      body: JSON.stringify({ email: $("email").value.trim(), password: $("password").value })
    });
    const me = await api("/api/me");
    if (result.subscription_url) {
      currentSubscriptionUrl = result.subscription_url;
      $("subscription-output").textContent = currentSubscriptionUrl;
      $("copy-subscription").disabled = false;
    }
    showDashboard(me.user || result.user, me);
  } catch (error) { message("auth-message", error.message); }
  finally { button.disabled = false; }
});
document.querySelectorAll(".side-link").forEach((link) => link.addEventListener("click", () => navigate(link.dataset.page)));
document.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.go)));
$("config-form").addEventListener("submit", async (event) => {
  event.preventDefault(); message("config-message", "");
  const button = $("config-form").querySelector("button[type=submit]"); button.disabled = true;
  try {
    await api("/api/configs", { method: "POST", body: JSON.stringify({ name: $("config-name").value.trim(), config_data: $("config-data").value }) });
    $("config-name").value = ""; $("config-data").value = "";
    message("config-message", "کانفیگ با موفقیت ذخیره شد.", true);
    await loadConfigs();
  } catch (error) { message("config-message", error.message); }
  finally { button.disabled = false; }
});
$("generate-subscription").addEventListener("click", async () => {
  const button = $("generate-subscription"); button.disabled = true; message("subscription-message", "");
  try {
    const data = await api("/api/subscription/rotate", { method: "POST", body: JSON.stringify({}) });
    currentSubscriptionUrl = data.subscription_url;
    $("subscription-output").textContent = currentSubscriptionUrl;
    $("copy-subscription").disabled = false;
    message("subscription-message", "لینک جدید ساخته شد. لینک قبلی دیگر معتبر نیست.", true);
  } catch (error) { message("subscription-message", error.message); }
  finally { button.disabled = false; }
});
$("copy-subscription").addEventListener("click", async () => {
  if (!currentSubscriptionUrl) return;
  try { await navigator.clipboard.writeText(currentSubscriptionUrl); message("subscription-message", "لینک کپی شد.", true); }
  catch { message("subscription-message", "کپی خودکار در دسترس نیست؛ لینک را دستی انتخاب کن."); }
});
$("logout").addEventListener("click", async () => {
  try { await api("/api/logout", { method: "POST", body: JSON.stringify({}) }); } catch {}
  currentSubscriptionUrl = ""; showAuth(); setMode("login");
});
checkSession();
function showSitePage(page){document.querySelectorAll(".site-page").forEach(el=>el.classList.toggle("active",el.id==="site-"+page));document.querySelectorAll(".site-link").forEach(el=>el.classList.toggle("active",el.dataset.sitePage===page));window.scrollTo({top:0,behavior:"smooth"});if(page==="account"&&currentUser)navigate("overview")}
document.querySelectorAll("[data-site-page]").forEach(el=>el.addEventListener("click",event=>{event.preventDefault();showSitePage(el.dataset.sitePage)}));
