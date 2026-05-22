'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Sparkles, User, Crown, LogOut, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';

const navLinks = [
	{ label: 'Tools', href: '/tools' },
	{ label: 'Pricing', href: '/pricing' },
	{ label: 'Blog', href: '/blog' },
];

export function Navbar() {
	const [mobileOpen, setMobileOpen] = useState(false);
	const [profileOpen, setProfileOpen] = useState(false);
	const { user, signOut } = useAuth();

	return (
		<header className='sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl'>
			<nav className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8'>
				{/* Logo */}
				<Link href='/' className='flex items-center gap-2.5'>
					<div className='flex h-9 w-9 items-center justify-center rounded-lg bg-brand-indigo'>
						<Sparkles className='h-5 w-5 text-brand-gold' />
					</div>
					<div className='flex flex-col'>
						<span className='text-sm font-bold leading-tight tracking-tight text-foreground font-display'>
							SHIVARKAA
						</span>
						<span className='text-[10px] font-medium leading-tight tracking-widest text-brand-gold uppercase'>
							Convert
						</span>
					</div>
				</Link>

				{/* Desktop Nav */}
				<div className='hidden md:flex items-center gap-8'>
					{navLinks.map(link => (
						<Link
							key={link.href}
							href={link.href}
							className='text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'
						>
							{link.label}
						</Link>
					))}
				</div>

				{/* CTA */}
				<div className='hidden md:flex items-center gap-3'>
					<ThemeToggle />
					{user ? (
						<div className='relative'>
							<button
								onClick={() => setProfileOpen(!profileOpen)}
								className='flex items-center gap-2 rounded-full border border-border px-3 py-1.5 hover:bg-muted transition-colors'
							>
								<div className='w-7 h-7 rounded-full bg-brand-indigo flex items-center justify-center text-white text-xs font-bold'>
									{user.name.charAt(0).toUpperCase()}
								</div>
								<span className='text-sm font-medium max-w-[100px] truncate'>
									{user.name}
								</span>
								{user.plan === 'premium' && (
									<Crown className='h-3.5 w-3.5 text-brand-gold' />
								)}
							</button>
							{profileOpen && (
								<div className='absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-card shadow-xl p-2 z-50'>
									<div className='px-3 py-2 border-b border-border mb-1'>
										<p className='text-sm font-medium truncate'>
											{user.name}
										</p>
										<p className='text-xs text-muted-foreground truncate'>
											{user.email}
										</p>
										<span
											className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
												user.plan === 'premium'
													? 'bg-brand-gold/20 text-brand-gold'
													: 'bg-muted text-muted-foreground'
											}`}
										>
											{user.plan === 'premium'
												? '★ Premium'
												: 'Free Plan'}
										</span>
									</div>
									<Link
										href='/profile'
										onClick={() => setProfileOpen(false)}
										className='flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors'
									>
										<User className='h-4 w-4' /> Profile
									</Link>
									<Link
										href='/settings'
										onClick={() => setProfileOpen(false)}
										className='flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors'
									>
										<Settings className='h-4 w-4' /> Settings
									</Link>
									{user.plan !== 'premium' && (
										<Link
											href='/checkout'
											onClick={() => setProfileOpen(false)}
											className='flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors text-brand-gold'
										>
											<Crown className='h-4 w-4' /> Upgrade to Premium
										</Link>
									)}
									<button
										onClick={() => {
											signOut();
											setProfileOpen(false);
										}}
										className='flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors w-full text-left text-red-500'
									>
										<LogOut className='h-4 w-4' /> Sign Out
									</button>
								</div>
							)}
						</div>
					) : (
						<>
							<Link href='/signin'>
								<Button variant='ghost' size='sm'>
									Sign In
								</Button>
							</Link>
							<Link href='/checkout'>
								<Button variant='gold' size='sm'>
									Get Premium
								</Button>
							</Link>
						</>
					)}
				</div>

				{/* Mobile Toggle */}
				<button
					className='md:hidden'
					onClick={() => setMobileOpen(!mobileOpen)}
				>
					{mobileOpen ? (
						<X className='h-6 w-6' />
					) : (
						<Menu className='h-6 w-6' />
					)}
				</button>
			</nav>

			{/* Mobile Menu */}
			{mobileOpen && (
				<div className='md:hidden border-t border-border bg-background px-4 py-4 space-y-3'>
					{navLinks.map(link => (
						<Link
							key={link.href}
							href={link.href}
							className='block text-sm font-medium text-muted-foreground py-2'
							onClick={() => setMobileOpen(false)}
						>
							{link.label}
						</Link>
					))}
					<div className='pt-3 flex flex-col gap-2'>
						<ThemeToggle />
						{user ? (
							<>
								<Link
									href='/profile'
									onClick={() => setMobileOpen(false)}
								>
									<Button
										variant='outline'
										size='sm'
										className='w-full gap-2'
									>
										<User className='h-4 w-4' /> Profile
									</Button>
								</Link>
								<Button
									variant='outline'
									size='sm'
									className='w-full gap-2 text-red-500'
									onClick={() => {
										signOut();
										setMobileOpen(false);
									}}
								>
									<LogOut className='h-4 w-4' /> Sign Out
								</Button>
							</>
						) : (
							<>
								<Link href='/signin'>
									<Button variant='outline' size='sm' className='w-full'>
										Sign In
									</Button>
								</Link>
								<Link href='/checkout'>
									<Button variant='gold' size='sm' className='w-full'>
										Get Premium
									</Button>
								</Link>
							</>
						)}
					</div>
				</div>
			)}
		</header>
	);
}
