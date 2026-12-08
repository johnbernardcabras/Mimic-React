import { Home, BookOpen, User, Menu, X } from 'lucide-react';

const NAV_SECTIONS = [
    {
        label: 'Main',
        icon: Home,
        items: [{ id: 'home', name: 'Home' }],
    },
    {
        label: 'Learn & Practice',
        icon: BookOpen,
        items: [
            { id: 'choose', name: 'Choose Topic' },
            { id: 'explore', name: 'Explore' },
            { id: 'session', name: 'Interactive Session' },
        ],
    },
    {
        label: 'Profile',
        icon: User,
        items: [{ id: 'profile', name: 'Settings & Profile' }],
    },
];

const BrandLogo = () => (
    <div className="flex items-center gap-2.5">
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="9" fill="#131624" stroke="rgba(165,180,252,0.3)" />
            <path d="M9.5 24.5V12L18 19.5L26.5 12V24.5" stroke="#a5b4fc" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="9.5" cy="12" r="2.3" fill="#67e8f9" />
            <circle cx="26.5" cy="12" r="2.3" fill="#67e8f9" />
            <circle cx="18" cy="19.5" r="2.3" fill="#818cf8" />
            <circle cx="9.5" cy="24.5" r="2" fill="#a5b4fc" />
            <circle cx="26.5" cy="24.5" r="2" fill="#a5b4fc" />
        </svg>
        <span className="brand-font text-2xl font-bold tracking-wider text-white">MIMIC</span>
    </div>
);

export default function Sidebar({ activeView, onSelectView, isMobileOpen, setIsMobileOpen }) {
    const handleNav = (viewId) => {
        onSelectView(viewId);
        setIsMobileOpen(false);
    };

    return (
        <>
            {/* Mobile Top Header */}
            <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-mimic-sidebar border-b border-indigo-300/15 px-4 py-3">
                <BrandLogo />
                <button
                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                    className="p-2 rounded-lg bg-slate-900/80 border border-indigo-300/20 text-slate-100 hover:border-indigo-300/50"
                    aria-label="Toggle Menu"
                >
                    {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </header>

            {/* Mobile Backdrop */}
            {isMobileOpen && (
                <div
                    onClick={() => setIsMobileOpen(false)}
                    className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
                />
            )}

            {/* Sidebar Drawer */}
            <aside
                className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-mimic-sidebar border-r border-indigo-300/15 p-4 flex flex-col transition-transform duration-200 ${
                    isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="px-2 pt-2 pb-6">
                    <BrandLogo />
                </div>

                <nav className="flex flex-col gap-1">
                    {NAV_SECTIONS.map((section) => {
                        const Icon = section.icon;
                        return (
                            <div key={section.label} className="mb-4">
                                <div className="flex items-center justify-between px-2 mb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    {section.label}
                  </span>
                                    <Icon size={14} className="text-mimic-violet" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    {section.items.map((item) => {
                                        const isActive = activeView === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                onClick={() => handleNav(item.id)}
                                                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition ${
                                                    isActive
                                                        ? 'bg-gradient-to-r from-indigo-500/20 to-sky-400/10 border border-indigo-300/45 text-mimic-violet font-semibold'
                                                        : 'text-slate-400 hover:text-white hover:bg-indigo-300/5 border border-transparent font-medium'
                                                }`}
                                            >
                                                {item.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}