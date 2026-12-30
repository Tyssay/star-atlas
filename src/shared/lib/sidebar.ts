export const SIDEBAR_STORAGE_KEY = "star-atlas-sidebar";

export const SIDEBAR_BOOTSTRAP_SCRIPT = `(function(){try{if(localStorage.getItem("${SIDEBAR_STORAGE_KEY}")==="collapsed"){document.documentElement.dataset.sidebar="collapsed";}}catch(error){}})();`;
