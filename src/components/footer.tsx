export function Footer() {
  return (
    <footer className="relative z-20 border-t border-border bg-surface py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="font-display text-2xl font-bold text-primary-600">
            RentSafe
          </div>
          <div className="flex gap-8 text-sm text-foreground-muted">
            <a
              href="https://www.instagram.com/torikh_abdullah/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary-500"
            >
              Instagram
            </a>
            <a
              href="https://www.linkedin.com/in/torikh-abdullah-naser-80a738320/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary-500"
            >
              LinkedIn
            </a>
          </div>
          <div className="text-sm text-foreground-muted">
            © 2026 RentSafe AI. Crafting trust in rentals.
          </div>
        </div>
      </div>
    </footer>
  );
}
