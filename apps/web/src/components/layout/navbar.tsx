'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Sparkles, Layers, ShieldCheck, Heart, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { ThemeToggle } from '@/components/theme-toggle';

const navLinks = [
	{ label: 'PDF Tools', href: '/tools#pdf' },
	{ label: 'Image Tools', href: '/tools#image' },
	{ label: 'Video & Audio', href: '/tools#video' },
	{ label: 'AI Tools', href: '/tools#ai' },
];

export function Navbar() {
	const [mobileOpen, setMobileOpen] = useState(false);

	return (
		<header className='sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl'>
			<nav className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8'>
				{/* Logo / Home Button */}
				<Logo size='md' href='/' />

				{/* Desktop Nav */}
				<div className='hidden md:flex items-center gap-6 lg:gap-8'>
					{navLinks.map(link => (
						<Link
							key={link.label}
							href={link.href}
							className='text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'
						>
							{link.label}
						</Link>
					))}
				</div>

				{/* Actions & Free Badge */}
				<div className='hidden md:flex items-center gap-2.5'>
					<Link
						href='/#search'
						onClick={e => {
							if (window.location.pathname === '/') {
								e.preventDefault();
								const input = document.querySelector('input[aria-label="Search conversion tools"]') as HTMLInputElement;
								if (input) {
									input.focus();
									input.scrollIntoView({ behavior: 'smooth', block: 'center' });
								}
							}
						}}
						className='flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border/80 bg-muted/60 hover:bg-muted text-xs text-muted-foreground hover:text-foreground transition-all'
						title='Search tools'
					>
						<Search className='h-3.5 w-3.5 text-brand-sapphire' />
						<span>Search tools...</span>
						<kbd className='px-1.5 py-0.5 text-[10px] rounded bg-background border border-border/60 text-muted-foreground font-mono'>⌘K</kbd>
					</Link>
					<div className='flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold'>
						<ShieldCheck className='h-3.5 w-3.5' />
						<span>100% Free</span>
					</div>
					<ThemeToggle />
					<Link href='/tools'>
						<Button variant='gold' size='sm' className='gap-1.5 shadow-sm font-semibold'>
							<Layers className='h-4 w-4' /> All Tools
						</Button>
					</Link>
				</div>

				{/* Mobile Actions: Dark Mode Button always visible + Menu Toggle */}
				<div className='flex md:hidden items-center gap-2'>
					<ThemeToggle />
					<button
						className='p-2 rounded-lg text-muted-foreground hover:text-foreground'
						onClick={() => setMobileOpen(!mobileOpen)}
						aria-label='Toggle menu'
					>
						{mobileOpen ? <X className='h-6 w-6' /> : <Menu className='h-6 w-6' />}
					</button>
				</div>
			</nav>

			{/* Mobile Menu */}
			{mobileOpen && (
				<div className='md:hidden border-t border-border bg-background/95 backdrop-blur-xl px-4 py-5 space-y-4'>
					<div className='flex items-center justify-between py-1'>
						<span className='text-xs font-semibold text-brand-gold uppercase tracking-wider'>
							No Sign In • No Premium
						</span>
					</div>
					<div className='space-y-1'>
						{navLinks.map(link => (
							<Link
								key={link.label}
								href={link.href}
								className='block text-sm font-medium text-foreground py-2 px-3 rounded-lg hover:bg-muted transition-colors'
								onClick={() => setMobileOpen(false)}
							>
								{link.label}
							</Link>
						))}
					</div>
					<div className='pt-2'>
						<Link href='/tools' onClick={() => setMobileOpen(false)}>
							<Button variant='gold' size='lg' className='w-full font-semibold gap-2'>
								<Layers className='h-4 w-4' /> Explore All 37 Free Tools
							</Button>
						</Link>
					</div>
				</div>
			)}
		</header>
	);
}
