import { useState } from 'react';
import { Pencil, ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/mimicData';

export default function ProfileView({ defaultMode, setDefaultMode }) {
    const [profile, setProfile] = useState({ name: 'John Bernard Cabras', email: 'cabras123@gmail.com' });
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState(profile);
    const [openFaqId, setOpenFaqId] = useState('faq-1');

    const handleSave = (e) => {
        e.preventDefault();
        if (!draft.name.trim() || !draft.email.includes('@')) return;
        setProfile(draft);
        setIsEditing(false);
    };

    return (
        <section className="space-y-4">
            <div className="border-b border-indigo-300/15 pb-4 mb-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-mimic-violet mb-1">Profile</div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">Settings &amp; Profile</h1>
            </div>

            {/* Account Settings Card */}
            <div className="rounded-2xl border border-indigo-300/15 bg-mimic-surface p-5">
                {!isEditing ? (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-sm font-bold text-white mb-2">Account Settings</h2>
                            <div className="text-xs text-slate-400">Name: <span className="text-white">{profile.name}</span></div>
                            <div className="text-xs text-slate-400">Email: <span className="text-white">{profile.email}</span></div>
                        </div>
                        <button
                            onClick={() => { setDraft(profile); setIsEditing(true); }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/20 bg-slate-900/80 px-4 py-1.5 text-xs font-semibold text-slate-100 hover:border-indigo-300/50"
                        >
                            <Pencil size={13} /> Edit
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="space-y-3">
                        <h2 className="text-sm font-bold text-white">Edit Account Settings</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input
                                type="text"
                                value={draft.name}
                                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                                className="rounded-xl border border-indigo-300/20 bg-mimic-input px-3.5 py-2 text-sm text-white focus:border-mimic-violet focus:outline-none"
                                required
                            />
                            <input
                                type="email"
                                value={draft.email}
                                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                                className="rounded-xl border border-indigo-300/20 bg-mimic-input px-3.5 py-2 text-sm text-white focus:border-mimic-violet focus:outline-none"
                                required
                            />
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className="rounded-full bg-gradient-to-r from-indigo-300 to-indigo-500 px-4 py-1.5 text-xs font-bold text-mimic-base">
                                Save Changes
                            </button>
                            <button type="button" onClick={() => setIsEditing(false)} className="rounded-full border border-indigo-300/20 px-4 py-1.5 text-xs text-slate-300">
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Practice Mode Toggle */}
            <div className="rounded-2xl border border-indigo-300/15 bg-mimic-surface p-5 flex items-center justify-between">
                <span className="text-sm text-slate-300">Default Practice mode:</span>
                <div className="inline-flex rounded-full border border-indigo-300/15 bg-mimic-input p-1">
                    {['chat', 'voice'].map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setDefaultMode(mode)}
                            className={`rounded-full px-4 py-1 text-xs font-semibold capitalize transition ${
                                defaultMode === mode
                                    ? 'bg-gradient-to-r from-indigo-300 to-indigo-500 text-mimic-base'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* FAQ Accordion */}
            <div className="rounded-2xl border border-indigo-300/15 bg-mimic-surface p-5 space-y-2">
                <h2 className="text-sm font-bold text-white mb-3">Frequently Asked Questions</h2>
                {FAQ_ITEMS.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                        <div key={faq.id} className="rounded-xl border border-indigo-300/15 bg-mimic-input overflow-hidden">
                            <button
                                onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-100"
                            >
                                <span>{faq.question}</span>
                                <ChevronDown size={16} className={`text-mimic-violet transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isOpen && <div className="px-4 pb-3 text-xs text-slate-400">{faq.answer}</div>}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}