// shared helper module used by all pages (ES module)
const API = '/api';

export function getToken() { return localStorage.getItem('token'); }
export function getUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch (e) { return null; }
}

export async function api(url, method = 'GET', body, isForm = false) {
  const headers = {};
  if (getToken()) headers.Authorization = 'Bearer ' + getToken();
  if (body && !isForm) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  const res = await fetch(API + url, { method, headers, body });
  let data = {};
  try { data = await res.json(); } catch (e) { /* empty body */ }
  if (res.status === 401 && getToken()) {
    // token expired or invalid: force a fresh login
    localStorage.clear();
    location.href = '/login.html';
    throw new Error(data.message || 'Please login again');
  }
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export function logout() {
  localStorage.clear();
  location.href = '/login.html';
}

export function requireLogin() {
  if (!getToken()) { location.href = '/login.html'; return false; }
  return true;
}

// stops people from injecting html through item text
export function esc(text) {
  const d = document.createElement('div');
  d.textContent = text == null ? '' : String(text);
  return d.innerHTML;
}

export function showNav() {
  const user = getUser();
  let links = '<a class="brand" href="/">Campus Lost &amp; Found</a><a href="/">Home</a>';
  if (user) {
    links += '<a href="/report.html">Report Item</a><a href="/dashboard.html">My Dashboard</a>';
    if (user.role === 'admin') links += '<a href="/admin.html">Admin</a>';
    links += '<span class="hello">Hi, ' + esc(user.name) + '</span><button id="logoutBtn">Logout</button>';
  } else {
    links += '<a href="/login.html">Login</a><a href="/register.html">Register</a>';
  }
  const nav = document.getElementById('nav');
  nav.innerHTML = links;
  const btn = document.getElementById('logoutBtn');
  if (btn) btn.addEventListener('click', logout);
}

showNav(); // module scripts run after the page is parsed
