import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const AppFooter: React.FC = () => (
  <footer className="w-full bg-surface-container-lowest border-t border-outline-variant">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-on-surface-variant text-xs">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
        <span>Private &amp; Encrypted · Anonymous reporting supported</span>
      </div>
      <span>© 2024 State University Campus Care</span>
    </div>
  </footer>
);
