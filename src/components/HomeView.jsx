import { BookOpen, User, ArrowUpRight, Search, MessageSquare } from 'lucide-react';

export default function HomeView({ onNavigate }) {
    const quickActions = [
        { id: 'choose', title: 'Choose Topic', desc: 'Browse suggested topics', icon: ArrowUpRight },
        { id: 'explore', title: 'Explore', desc: 'Search your topic in mind', icon: Search },
        { id: 'session', title: 'Interactive Session', desc: 'Start chatting with Mimic', icon: MessageSquare },
    ];

    const profileLinks = [
        'Settings & Profile',
        'Account Settings',
        'Preferences',
        'Help',
        'Privacy',
        'Accessibility',
    ];

    return (
        <section className="space-y-6">
            {/* Hero Banner */}
            <div className="rounded-2xl border border-indigo-300/15 bg-gradient-to-br from-[#1b1838] to-[#152136] p-6 md:p-10 shadow-xl">
        <span className="inline-block rounded-full border border-indigo-300/25 bg-indigo-300/15 px-3.5 py-1 text-xs font-semibold text-mimic-violet mb-4">
          Welcome!
        </span>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-6 max-w-2xl leading-tight">
                    Let us be the guide to your learning journey.
                </h1>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => onNavigate('choose')}
                        className="rounded-full bg-gradient-to-r from-indigo-300 to-indigo-500 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-mimic-base hover:brightness-105 transition"
                    >
                        Learn &amp; Practice
                    </button>
                    <button
                        onClick={() => onNavigate('profile')}
                        className="rounded-full border border-indigo-300/20 bg-slate-900/80 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-100 hover:border-indigo-300/50 transition"
                    >
                        Profile
                    </button>
                </div>
            </div>

            <h2 className="text-lg font-bold text-white">Jump right into action!</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Learn & Practice Card */}
                <div className="rounded-2xl border border-indigo-300/15 bg-gradient-to-br from-[#1b1838] to-[#152136] p-6 flex flex-col gap-3">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                        <BookOpen size={18} className="text-mimic-violet" />
                        Learn &amp; Practice
                    </h3>
                    {quickActions.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className="w-full text-left rounded-xl border border-indigo-300/15 bg-mimic-input p-3.5 flex items-center justify-between transition hover:-translate-y-0.5 hover:border-indigo-300/45"
                            >
                                <div>
                                    <div className="font-semibold text-mimic-violet text-sm">{item.title}</div>
                                    <div className="text-xs text-slate-400">{item.desc}</div>
                                </div>
                                <Icon size={16} className="text-mimic-violet" />
                            </button>
                        );
                    })}
                </div>

                {/* Profile Card */}
                <div className="rounded-2xl border border-indigo-300/15 bg-gradient-to-br from-[#1b1838] to-[#152136] p-6 flex flex-col">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                        <User size={18} className="text-mimic-violet" />
                        Profile
                    </h3>
                    <div className="rounded-xl border border-indigo-300/15 bg-mimic-input p-4 flex-1 flex flex-col justify-between gap-2 text-sm">
                        {profileLinks.map((label, idx) => (
                            <button
                                key={label}
                                onClick={() => onNavigate('profile')}
                                className={`text-left hover:text-white transition ${
                                    idx === 0 ? 'font-semibold text-mimic-violet' : 'text-slate-400'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}