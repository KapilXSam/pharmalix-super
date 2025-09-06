import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import Cookies from 'js-cookie';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function clearAllClientCookies() {
  const allCookies = Cookies.get();
  for (const cookieName in allCookies) {
    // Ensure we are removing cookies from the correct domain/path
    Cookies.remove(cookieName, { path: '/', domain: window.location.hostname });
    // Fallback for cookies set on parent domains
    const domainParts = window.location.hostname.split('.');
    while (domainParts.length > 1) {
      const parentDomain = domainParts.slice(1).join('.');
      Cookies.remove(cookieName, { path: '/', domain: parentDomain });
      domainParts.shift();
    }
  }
}

export function clearNonAuthCookies() {
  const allCookies = Cookies.get();
  for (const cookieName in allCookies) {
    if (!cookieName.startsWith('sb-') && !cookieName.startsWith('supabase-')) {
       Cookies.remove(cookieName, { path: '/', domain: window.location.hostname });
       const domainParts = window.location.hostname.split('.');
       while (domainParts.length > 1) {
         const parentDomain = domainParts.slice(1).join('.');
         Cookies.remove(cookieName, { path: '/', domain: parentDomain });
         domainParts.shift();
       }
    }
  }
}
