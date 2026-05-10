import React from 'react';
import { NavLink } from 'react-router-dom';
import { logout } from '../utils/api';

const adminLinks = [
	{
		to: '/admin',
		label: 'Dashboard',
		icon: (
			<svg
				className="w-5 h-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
				/>
			</svg>
		),
	},
	{
		to: '/admin/projects',
		label: 'Projects',
		icon: (
			<svg
				className="w-5 h-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
				/>
			</svg>
		),
	},
	{
		to: '/admin/labs',
		label: 'Labs',
		icon: (
			<svg
				className="w-5 h-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
				/>
			</svg>
		),
	},
	{
		to: '/admin/messages',
		label: 'Messages',
		icon: (
			<svg
				className="w-5 h-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8m-18 8h18a2 2 0 002-2V8a2 2 0 00-2-2H3a2 2 0 00-2 2v6a2 2 0 002 2z"
				/>
			</svg>
		),
	},
];

interface AdminSidebarProps {
	mobileOpen?: boolean;
	onClose?: () => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ mobileOpen, onClose }) => {
	const handleLogout = () => {
		logout();
	};

	const linkClass = ({ isActive }: { isActive: boolean }) =>
		`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
			isActive
				? 'bg-[var(--color-accent)] text-white shadow-sm'
				: 'text-[var(--color-text-body)] hover:bg-[var(--color-bg)] hover:text-[var(--color-accent)]'
		}`;

	const sidebarContent = (
		<div className="flex flex-col h-full p-4 bg-[var(--color-surface)]/95 backdrop-blur-md border-r border-[var(--color-border)]">
			<div className="mb-6 p-3 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-border)]">
				<p className="font-syne font-bold text-[var(--color-accent)] text-lg">
					Bischof Nkhata
				</p>
				<p className="text-xs text-[var(--color-text-muted)] mt-0.5">
					Admin Workspace
				</p>
			</div>
			<nav className="flex flex-col gap-1 flex-1">
				{adminLinks.map((link) => (
					<NavLink
						key={link.to}
						to={link.to}
						end={link.to === '/admin'}
						className={linkClass}
						onClick={onClose}
					>
						{link.icon}
						{link.label}
					</NavLink>
				))}
			</nav>
			<button
				onClick={handleLogout}
				className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors min-h-[44px] mt-4"
			>
				<svg
					className="w-5 h-5"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
					/>
				</svg>
				Logout
			</button>
		</div>
	);

	return (
		<>
			{/* Desktop sidebar */}
			<aside className="hidden lg:flex flex-col w-64 min-h-screen fixed left-0 top-0">
				{sidebarContent}
			</aside>

			{/* Mobile overlay drawer */}
			{mobileOpen && (
				<div className="lg:hidden fixed inset-0 z-50 flex">
					<div className="w-64 flex flex-col">{sidebarContent}</div>
					<div
						className="flex-1 bg-black/50"
						onClick={onClose}
					/>
				</div>
			)}
		</>
	);
};

export default AdminSidebar;
