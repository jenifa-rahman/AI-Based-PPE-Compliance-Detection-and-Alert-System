'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'

export function Navigation() {
  const pathname = usePathname()

  const handleLogout = () => {
    // Clear persisted home state
    sessionStorage.removeItem('latest_detection')
    sessionStorage.removeItem('latest_image')

    // Clear cookies
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

    // Redirect to login
    window.location.replace('/auth/login');
  }

  const isActive = (path: string) => pathname === path

  const navItems = [
    { label: 'Home', href: '/home' },
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Profile', href: '/profile' },
  ]

  return (
    <nav className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">PPE</span>
            </div>
            <span className="font-semibold text-foreground text-sm hidden sm:inline">
              Compliance Detection
            </span>
          </Link>

          {/* Nav Items */}
          <div className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-secondary'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Logout */}
          <Button
            onClick={handleLogout}
            size="sm"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Logout
          </Button>

        </div>
      </div>
    </nav>
  )
}
