import React from "react";

export default function Navbar1() {
  const handleFacebookShare = (e) => {
    e && e.preventDefault();
    const url = encodeURIComponent(window.location.href);
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    window.open(
      shareUrl,
      "fbShareWindow",
      "height=450,width=550,top=100,left=100,resizable=yes,scrollbars=yes,toolbar=no,menubar=no"
    );
  };

  const handleInstagramShare = (e) => {
    e && e.preventDefault();
    // Always open Instagram homepage in a popup (match Facebook popup sizing)
    window.open(
      'https://www.instagram.com/',
      'igShareWindow',
      'height=450,width=550,top=100,left=100,resizable=yes,scrollbars=yes,toolbar=no,menubar=no'
    );
  };

  const handleWhatsAppShare = (e) => {
    e && e.preventDefault();
    const url = window.location.href;
    const text = `${document.title || ''} - ${url}`;
    // Prefer Web Share API on mobile
    if (navigator.share) {
      navigator.share({ title: document.title || 'Share', text, url }).catch(() => {});
      return;
    }
    // Fallback: WhatsApp web API
    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(
      shareUrl,
      'waShareWindow',
      'height=700,width=600,top=100,left=100,resizable=yes,scrollbars=yes,toolbar=no,menubar=no'
    );
  };

  return (
    <header className="navbar1">
      <div className="logo"></div>
     
      <nav>
        {/* <a href="#about" className="login-btn">About</a>
        <a href="#features" className="login-btn">Features</a> */}
        <a href="/login" className="login-btn">Login</a>
        <a href="/signup" className="signup-btn">Sign Up</a>
        <a href="/route" className="signup-btn">route</a>
        <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className="fb-share-btn"
            onClick={handleFacebookShare}
            aria-label="Share on Facebook"
            title="Share on Facebook"
            style={{
              background: '#1877F2',
              color: '#ffffff',
              border: 'none',
              padding: 8,
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
            >
              <path
                fill="#ffffff"
                d="M22 12a10 10 0 10-11.5 9.9v-7h-2v-3h2v-2.3c0-2 1.2-3.1 3-3.1.9 0 1.8.1 1.8.1v2h-1c-1 0-1.3.6-1.3 1.2V12h2.3l-.4 3h-1.9v7A10 10 0 0022 12z"
              />
            </svg>
          </button>

          <button
            type="button"
            className="ig-share-btn"
            onClick={handleInstagramShare}
            aria-label="Share on Instagram"
            title="Share on Instagram"
            style={{
              background: 'linear-gradient(45deg,#f58529,#dd2a7b,#8134af)',
              color: '#ffffff',
              border: 'none',
              padding: 8,
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
            >
              <path
                fill="#ffffff"
                d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2c1.65 0 3 1.35 3 3v10c0 1.65-1.35 3-3 3H7c-1.65 0-3-1.35-3-3V7c0-1.65 1.35-3 3-3h10zM12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zm0 2a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM17.8 6.2a.9.9 0 11-1.8 0 .9.9 0 011.8 0z"
              />
            </svg>
          </button>

          <button
            type="button"
            className="wa-share-btn"
            onClick={handleWhatsAppShare}
            aria-label="Share on WhatsApp"
            title="Share on WhatsApp"
            style={{
              background: '#25D366',
              color: '#ffffff',
              border: 'none',
              padding: 8,
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
            >
              <path
                fill="#ffffff"
                d="M20.52 3.48A11.88 11.88 0 0012 0C5.37 0 .06 4.78.06 10.72c0 1.89.5 3.76 1.45 5.4L0 24l7.11-1.84c1.57.44 3.18.66 4.89.66 6.63 0 11.94-4.78 11.94-10.72 0-2.86-1.1-5.55-3.42-7.62zM12 21.5c-1.48 0-2.94-.18-4.32-.52l-.31-.09-4.22 1.1 1.14-3.99-.2-.33A8.64 8.64 0 013.3 10.72c0-4.07 4.2-7.42 8.7-7.42 2.32 0 4.49.85 6.12 2.4 1.6 1.53 2.5 3.62 2.5 5.74 0 4.07-4.2 7.42-8.7 7.42z"
              />
              <path
                fill="#ffffff"
                d="M17.56 14.2c-.28-.14-1.66-.82-1.92-.92-.26-.1-.45-.14-.64.14-.2.28-.78.92-.96 1.11-.18.2-.36.22-.66.07-.3-.14-1.25-.46-2.38-1.47-.88-.78-1.48-1.74-1.65-2.04-.17-.3-.02-.46.13-.6.13-.13.3-.36.45-.54.15-.18.2-.3.3-.5.09-.2.05-.37-.02-.52-.07-.14-.64-1.54-.88-2.11-.23-.55-.47-.48-.64-.49l-.55-.01c-.18 0-.48.07-.73.34-.25.27-.96.93-.96 2.27 0 1.34.99 2.64 1.13 2.82.15.18 1.95 3 4.72 4.21 1.7.73 2.88.93 3.88 1.05.6.08 1.15.06 1.58.04.48-.03 1.66-.68 1.9-1.34.24-.66.24-1.22.17-1.34-.07-.12-.26-.2-.54-.34z"
              />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}