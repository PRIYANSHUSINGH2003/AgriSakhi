const KEY='agrisakhi-history-v2';
export function loadHistory(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}}
export function saveHistory(items){localStorage.setItem(KEY,JSON.stringify(items.slice(0,12)))}
