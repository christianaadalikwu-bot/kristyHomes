/**
 * Utility function to clean image URLs that might be copy-pasted as HTML embed codes,
 * Markdown syntax, or BBCode by users.
 */
export function cleanImageUrl(url: string | undefined | null): string {
  if (!url) {
    return 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';
  }
  
  let cleaned = url.trim();
  
  // 1. Check for HTML <img> src tag
  const imgHtmlMatch = cleaned.match(/<img\s+[^>]*src=["']([^"']+)["']/i);
  if (imgHtmlMatch && imgHtmlMatch[1]) {
    return imgHtmlMatch[1].trim();
  }
  
  // 2. Check for Markdown image format: ![alt](url)
  const mdMatch = cleaned.match(/!\[.*?\]\((.*?)\)/i);
  if (mdMatch && mdMatch[1]) {
    return mdMatch[1].trim();
  }

  // 3. Check for BBCode image format: [img]url[/img]
  const bbMatch = cleaned.match(/\[img\](.*?)\[\/img\]/i);
  if (bbMatch && bbMatch[1]) {
    return bbMatch[1].trim();
  }

  // 4. Fallback: If it contains HTML tags but didn't match the image regex,
  // try to extract any URL starting with http/https inside it.
  if (cleaned.includes('<') || cleaned.includes('>')) {
    const urlMatch = cleaned.match(/https?:\/\/[^\s"'<>]+/i);
    if (urlMatch && urlMatch[0]) {
      return urlMatch[0].trim();
    }
  }

  return cleaned;
}
