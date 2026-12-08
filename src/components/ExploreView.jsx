import { useState, useEffect } from 'react';
import { Search, ArrowRight, Sparkles } from 'lucide-react';
import { EXPLORE_TOPICS } from '../data/mimicData';
import { suggestExploreTopics } from '../services/geminiService';

export default function ExploreView({ onSelectTopic }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [aiSuggestions, setAiSuggestions] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const trimmedQuery = searchQuery.trim();

    const localMatches = EXPLORE_TOPICS.filter((topic) =>
        topic.title.toLowerCase().includes(trimmedQuery.toLowerCase())
    );

    useEffect(() => {
        if (trimmedQuery.length < 2) {
            setAiSuggestions([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);
        const timer = setTimeout(async () => {
            const results = await suggestExploreTopics(trimmedQuery);
            setAiSuggestions(results);
            setIsSearching(false);
        }, 450);

        return () => clearTimeout(timer);
    }, [trimmedQuery]);

    // Combine local matches + AI suggestions without duplicates
    const combinedTopics = [...localMatches.map((t) => t.title)];
    aiSuggestions.forEach((item) => {
        if (!combinedTopics.some((existing) => existing.toLowerCase() === item.toLowerCase())) {
            combinedTopics.push(item);
        }
    });

    const formattedCustomTopic = trimmedQuery.replace(/\b\w/g, (c) => c.toUpperCase());

    return (
        <section>
            <div className="border-b border-indigo-300/15 pb-4 mb-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-mimic-violet mb-1">
                    Learn &amp; Practice
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">Explore More Topics</h1>
            </div>

            {/* Controlled Live Search Input */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (trimmedQuery) onSelectTopic(formattedCustomTopic);
                }}
                className="flex items-center gap-3 rounded-full border border-indigo-300/15 bg-mimic-input px-4 py-2.5 mb-6 focus-within:border-mimic-violet"
            >
                <Search size={18} className="text-mimic-violet shrink-0" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any topic in mind (e.g., Cybersecurity, Photosynthesis, Stocks)..."
                    className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                {trimmedQuery && (
                    <button
                        type="submit"
                        className="rounded-full bg-gradient-to-r from-indigo-300 to-indigo-500 px-4 py-1.5 text-xs font-bold text-mimic-base shrink-0 hover:brightness-105 transition"
                    >
                        Start Topic
                    </button>
                )}
            </form>

            {/* Direct Custom Topic Launch Card when typing */}
            {trimmedQuery && (
                <button
                    type="button"
                    onClick={() => onSelectTopic(formattedCustomTopic)}
                    className="w-full mb-5 rounded-2xl border border-indigo-300/40 bg-gradient-to-r from-indigo-500/20 to-sky-400/10 px-5 py-4 flex items-center justify-between text-left hover:border-mimic-violet transition cursor-pointer"
                >
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-mimic-violet mb-0.5">
                            Custom Topic
                        </div>
                        <div className="text-base font-bold text-white">
                            Start Interactive Session on &ldquo;{formattedCustomTopic}&rdquo;
                        </div>
                    </div>
                    <ArrowRight size={18} className="text-mimic-violet shrink-0" />
                </button>
            )}

            {isSearching && (
                <div className="flex items-center gap-2 text-xs text-mimic-violet mb-4 animate-pulse">
                    <Sparkles size={14} />
                    <span>Finding related topics for &ldquo;{trimmedQuery}&rdquo;...</span>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {combinedTopics.map((topicTitle) => (
                    <button
                        key={topicTitle}
                        type="button"
                        onClick={() => onSelectTopic(topicTitle)}
                        className="rounded-full border border-indigo-300/15 bg-gradient-to-br from-[#1b1838] to-[#152136] py-3.5 px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-indigo-300/45 cursor-pointer"
                    >
                        {topicTitle}
                    </button>
                ))}
            </div>
        </section>
    );
}