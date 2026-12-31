'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
import {
  getActiveSectionLabel,
  type DashboardNavGroup,
} from '@/components/layout/dashboard-nav';
import { DashboardNavList } from '@/components/layout/DashboardNavList';

interface MobileTopbarProps {
  navGroups: readonly DashboardNavGroup[];
  pathname: string;
  userName: string;
  roleLabel: string;
  onSignOut: () => void;
}

export function MobileTopbar({
  navGroups,
  pathname,
  userName,
  roleLabel,
  onSignOut,
}: MobileTopbarProps) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<() => void>(() => {});

  const closeDrawer = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setOpen(false);
  };

  useEffect(() => {
    closeRef.current = closeDrawer;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      closeRef.current();
    };
    const handleClose = () => {
      setOpen(false);
      triggerRef.current?.focus();
    };
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) closeRef.current();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, []);

  const sectionLabel = getActiveSectionLabel(pathname, navGroups);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-secondary-200 bg-white px-4 lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
          >
            <div className="relative h-7 w-7 overflow-hidden rounded-lg border border-secondary-200 bg-white">
              <Image
                src="/images/logo.jpg"
                alt="RentSafe AI"
                fill
                sizes="28px"
                className="object-cover"
              />
            </div>
            <span className="sr-only">RentSafe AI</span>
          </Link>
          <span className="h-5 w-px bg-secondary-200" aria-hidden="true" />
          <span className="truncate text-sm font-semibold text-primary-900">
            {sectionLabel}
          </span>
        </div>

        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={open}
          aria-controls="dashboard-mobile-drawer"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-secondary-200 text-primary-900 transition-colors hover:bg-secondary-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <dialog
        ref={dialogRef}
        id="dashboard-mobile-drawer"
        aria-label="Menu navigasi dashboard"
        className="m-0 ml-auto h-full max-h-none w-full max-w-xs border-l border-secondary-200 bg-white p-0 text-primary-900 backdrop:bg-primary-950/40"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-secondary-200 px-4">
            <span className="text-base font-bold tracking-tight text-primary-900">
              RentSafe <span className="text-accent-700">AI</span>
            </span>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup menu navigasi"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-secondary-600 transition-colors hover:bg-secondary-50 hover:text-primary-900 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <DashboardNavList
            navGroups={navGroups}
            pathname={pathname}
            userName={userName}
            roleLabel={roleLabel}
            ariaLabel="Navigasi dashboard mobile"
            onSignOut={onSignOut}
            onNavigate={closeDrawer}
          />
        </div>
      </dialog>
    </>
  );
}
