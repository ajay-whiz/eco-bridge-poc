import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';

export interface CookieOptions {
  expires?: Date | string;
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
  httpOnly?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UniversalStorageService implements Storage {

  [index: number]: string;
  [key: string]: any;

  public length: number = 0;
  private cookieCache: { [key: string]: string } = {};

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.updateLength();
    }
  }

  public clear(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.cookieCache = {};
      return;
    }

    // Clear localStorage if available
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.clear();
      }
    } catch (e) {
      // Ignore localStorage errors
    }

    // Clear all cookies
    const cookies = this.getAllCookies();
    Object.keys(cookies).forEach(key => {
      this.removeCookie(key);
    });
    
    this.cookieCache = {};
    this.updateLength();
  }

  public getItem(key: string): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return this.cookieCache[key] || null;
    }

    // Try localStorage first
    try {
      if (typeof localStorage !== 'undefined') {
        const value = localStorage.getItem(key);
        if (value !== null) {
          return value;
        }
      }
    } catch (e) {
      // Fallback to cookies if localStorage fails
    }

    // Fallback to cookies
    return this.getCookie(key);
  }

  public key(index: number): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      const keys = Object.keys(this.cookieCache);
      return keys[index] || null;
    }

    try {
      if (typeof localStorage !== 'undefined') {
        return localStorage.key(index);
      }
    } catch (e) {
      // Fallback to cookie keys
      const cookieKeys = Object.keys(this.getAllCookies());
      return cookieKeys[index] || null;
    }

    return null;
  }

  public removeItem(key: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      delete this.cookieCache[key];
      return;
    }

    // Remove from localStorage
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch (e) {
      // Ignore localStorage errors
    }

    // Remove from cookies
    this.removeCookie(key);
    this.updateLength();
  }

  public setItem(key: string, data: string, options?: CookieOptions): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.cookieCache[key] = data;
      return;
    }

    // Try localStorage first
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, data);
      }
    } catch (e) {
      // Fallback to cookies if localStorage fails (e.g., in private mode)
    }

    // Also set as cookie for cross-tab compatibility
    this.setCookie(key, data, options);
    this.updateLength();
  }

  // Native cookie methods
  private getCookie(name: string): string | null {
    if (!isPlatformBrowser(this.platformId) || !this.document.cookie) {
      return this.cookieCache[name] || null;
    }

    const nameEQ = name + '=';
    const cookies = this.document.cookie.split(';');
    
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return decodeURIComponent(cookie.substring(nameEQ.length));
      }
    }
    
    return null;
  }

  private setCookie(name: string, value: string, options?: CookieOptions): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.cookieCache[name] = value;
      return;
    }

    let cookieString = `${name}=${encodeURIComponent(value)}`;
    
    if (options) {
      if (options.expires) {
        if (typeof options.expires === 'string') {
          cookieString += `; expires=${options.expires}`;
        } else {
          cookieString += `; expires=${options.expires.toUTCString()}`;
        }
      }
      
      if (options.path) {
        cookieString += `; path=${options.path}`;
      }
      
      if (options.domain) {
        cookieString += `; domain=${options.domain}`;
      }
      
      if (options.secure) {
        cookieString += `; secure`;
      }
      
      if (options.sameSite) {
        cookieString += `; samesite=${options.sameSite}`;
      }
      
      if (options.httpOnly) {
        cookieString += `; httponly`;
      }
    } else {
      // Default expiration (30 days)
      const expires = new Date();
      expires.setTime(expires.getTime() + (30 * 24 * 60 * 60 * 1000));
      cookieString += `; expires=${expires.toUTCString()}; path=/`;
    }
    
    this.document.cookie = cookieString;
  }

  private removeCookie(name: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      delete this.cookieCache[name];
      return;
    }

    // Set cookie with past expiration date to remove it
    this.document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    
    // Also try to remove with different path variations
    this.document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
  }

  private getAllCookies(): { [key: string]: string } {
    if (!isPlatformBrowser(this.platformId) || !this.document.cookie) {
      return this.cookieCache;
    }

    const cookies: { [key: string]: string } = {};
    const cookieArray = this.document.cookie.split(';');
    
    for (let cookie of cookieArray) {
      cookie = cookie.trim();
      const [name, ...valueParts] = cookie.split('=');
      if (name && valueParts.length > 0) {
        cookies[name] = decodeURIComponent(valueParts.join('='));
      }
    }
    
    return cookies;
  }

  private updateLength(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.length = Object.keys(this.cookieCache).length;
      return;
    }

    try {
      if (typeof localStorage !== 'undefined') {
        this.length = localStorage.length;
      } else {
        this.length = Object.keys(this.getAllCookies()).length;
      }
    } catch (e) {
      this.length = Object.keys(this.getAllCookies()).length;
    }
  }

  // Additional utility methods
  public hasItem(key: string): boolean {
    return this.getItem(key) !== null;
  }

  public getAllItems(): { [key: string]: string } {
    if (!isPlatformBrowser(this.platformId)) {
      return { ...this.cookieCache };
    }

    const items: { [key: string]: string } = {};
    
    // Get from localStorage
    try {
      if (typeof localStorage !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) {
            items[key] = localStorage.getItem(key) || '';
          }
        }
      }
    } catch (e) {
      // Fallback to cookies only
    }
    
    // Merge with cookies (cookies take precedence for conflicts)
    const cookies = this.getAllCookies();
    Object.assign(items, cookies);
    
    return items;
  }
}
