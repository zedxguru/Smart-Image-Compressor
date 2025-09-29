// ===========================================
// script.js - Main UI Controller
// ===========================================
function showLoader() {
  document.getElementById("loader").style.display = "block";
}
function hideLoader() {
  document.getElementById("loader").style.display = "none";
}

/**
 * Screen par ek toast notification dikhata hai.
 * @param {string} message - Dikhane wala message.
 * @param {string} type - Toast ka type ('success', 'error', ya 'info').
 * @param {number} duration - Kitni der tak dikhana hai (milliseconds mein).
 */
function showToast(message, type = 'info', duration = 3000) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  
  toast.textContent = message;
  toast.className = 'toast show'; // Purani classes reset karein
  toast.classList.add(type); // Nayi type class add karein
  
  setTimeout(() => {
      toast.className = toast.className.replace("show", "");
  }, duration);
}


// --- Main Application Logic (Runs after HTML is loaded) ---
document.addEventListener("DOMContentLoaded", () => {

  // --- Tab Switching Logic ---
  const tabs = document.querySelectorAll(".tab");
  const navLinks = document.querySelectorAll(".main-nav a");

  window.switchTab = function (tabId, clickedLink) {
    // Sabhi content sections se 'active' class hatayein
    tabs.forEach(tab => {
        if (tab) tab.classList.remove("active");
    });
    
    // Sahi content section par 'active' class lagayein
    const activeTab = document.getElementById(tabId);
    if (activeTab) activeTab.classList.add("active");

    // Sabhi nav links se active style hatayein
    navLinks.forEach(link => {
        if (link) link.classList.remove("active-nav-link");
    });

    // Jis link par click hua hai, uspe active style lagayein
    if (clickedLink) clickedLink.classList.add("active-nav-link");
  };

  // Page load par default tab set karein
  if (navLinks.length > 0) {
      navLinks[0].classList.add("active-nav-link");
  }
  const defaultTab = document.getElementById('compressor');
  if (defaultTab) {
      defaultTab.classList.add("active");
  }


  // --- Theme Toggle Logic ---
  const themeToggle = document.getElementById("toggleTheme");
  
  if (themeToggle) {
    // Page load hote hi saved theme check karo aur apply karo
    if (localStorage.getItem('theme') === 'dark-mode') {
      document.body.classList.add("dark-mode");
      themeToggle.checked = true;
    }

    // Toggle par click karne ka event listener
    themeToggle.addEventListener("change", () => {
      if (themeToggle.checked) {
        document.body.classList.add("dark-mode");
        localStorage.setItem('theme', 'dark-mode');
      } else {
        document.body.classList.remove("dark-mode");
        localStorage.setItem('theme', 'light-mode');
      }
    });
  }


  // --- Login Button Alert Logic ---
  const loginButton = document.querySelector(".login-btn");
  if (loginButton) {
      loginButton.addEventListener("click", () => {
          alert("Login feature coming soon!");
      });
  }

});

