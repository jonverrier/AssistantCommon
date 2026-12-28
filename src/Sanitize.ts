/**
 * @module Sanitize
 * 
 * Sanitization functions for input and output strings.
 */
// Copyright (c) 2025, 2026 Jon Verrier

// ===Start StrongAI Generated Comment (20260219)===
// This module provides simple, safe string sanitization for inputs and outputs. It helps prevent control characters and HTML injection from user-provided text, and scrubs sensitive data before logging or displaying it.
// 
// sanitizeInputString accepts a string, null, or undefined and returns a sanitized string. It returns an empty string for nullish or falsy input. It removes ASCII control characters, strips HTML tags using a loose tag pattern, and trims surrounding whitespace. Use this for cleaning raw user input fields.
// 
// sanitizeOutputString targets display or logging scenarios. It accepts a string and an optional preserveLineFeeds flag (default false). When true, it keeps line feeds, carriage returns, and tabs while removing other control characters; otherwise it removes all control characters. It strips HTML tags, replaces email addresses (including cases where the @ is escaped) with [EMAIL], masks continuous 16–19 digit sequences as [CARD], and replaces phone numbers with [PHONE]: US numbers with optional country code and extensions, and UK national or E.164 numbers with spaces, hyphens, dots, or dashes. The result is trimmed.
// 
// There are no external imports. All functionality relies on in-module regular expressions.
// ===End StrongAI Generated Comment===

/**
 * Sanitizes a string input by removing potentially dangerous characters
 * @param input The string to sanitize
 * @returns Sanitized string
 */
export function sanitizeInputString(input: string | null | undefined): string {
    if (!input) return '';
    // Remove control characters and HTML tags
    return input.replace(/[\x00-\x1F\x7F-\x9F]/g, '')
                .replace(/<[^>]*>/g, '')
                .trim();
}

/**
 * Separators allowed between digits in a UK number: space, hyphen, dot,
 * en-dash, em-dash, and parentheses (for example 07584-323309 or +44 (0)20 4576 2064).
 */
const UK_PHONE_SEPARATOR = '[\\s.\\-–—()]';

/**
 * UK geographic or mobile numbers in national or E.164 form.
 * National: 0 plus 10 digits. E.164: +44 or 0044, optional trunk 0, then 10 digits.
 * Grouping characters listed in {@link UK_PHONE_SEPARATOR} may appear between digits.
 * Lookarounds keep the match from starting or ending inside a longer digit run.
 */
const UK_PHONE_REGEX = new RegExp(
   `(?<![0-9])(?:(?:\\+|00)44${UK_PHONE_SEPARATOR}*0?|0)(?:${UK_PHONE_SEPARATOR}*[0-9]){10}(?![0-9])`,
   'g'
);

/**
 * Sanitizes a string by removing potentially dangerous characters and sensitive information
 * @param input The string to sanitize
 * @param preserveLineFeeds Optional flag to preserve line feeds (\n) and carriage returns (\r). Defaults to false.
 * @returns A sanitized string with control characters, HTML tags, and sensitive data (emails, credit cards, phone numbers) removed
 */
export function sanitizeOutputString (input: string | null | undefined, preserveLineFeeds: boolean = false): string {
   if (!input) return '';
   
   // Create control character regex based on preserveLineFeeds flag
   const controlCharRegex = preserveLineFeeds 
       ? /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g  // Exclude \x09 (tab), \x0A (LF), \x0D (CR)
       : /[\x00-\x1F\x7F-\x9F]/g;                    // Remove all control characters
   
   return input
       .replace(controlCharRegex, '') // Remove control characters (conditionally preserving line feeds)
       .replace(/<[^>]*>/g, '') // Remove HTML tags
       .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]') // Replace email addresses
       .replace(/[a-zA-Z0-9._%+-]+\\@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]') // Replace escaped email addresses
       .replace(/\b\d{16,19}\b/g, '[CARD]') // Replace credit card numbers
       .replace(UK_PHONE_REGEX, '[PHONE]') // UK numbers before the US matcher so 11-digit 07... is not split
       .replace(/(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})(?:\s?(?:ext|x|extension)\.?\s?\d+)?/g, '[PHONE]') // Replace US phone numbers
       .trim();
}

