import { useState } from 'react';
import Sidebar from './components/Sidebar';
import HomeView from './components/HomeView';
import TopicCard from './components/TopicCard';
import ExploreView from './components/ExploreView';
import SessionView from './components/SessionView';
import ProfileView from './components/ProfileView';
import { CORE_SUBJECTS } from './data/mimicData';

export default function App() {
    const [activeView, setActiveView] = useState('home');
    const [activeTopic, setActiveTopic] = useState(null);
    const [sessionMode, setSessionMode] = useState('chat');
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleSelectTopic = (topicTitle) => {
        setActiveTopic(topicTitle);
        setActiveView('session');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            <Sidebar
                activeView={activeView}
                onSelectView={setActiveView}
                isMobileOpen={isMobileOpen}
                setIsMobileOpen={setIsMobileOpen}
            />

            <main className="flex-1 p-4 md:p-8 lg:p-12">
                <div className="max-w-5xl mx-auto">
                    {activeView === 'home' && <HomeView onNavigate={setActiveView} />}

                    {activeView === 'choose' && (
                        <section>
                            <div className="border-b border-indigo-300/15 pb-4 mb-6">
                                <div className="text-xs font-semibold uppercase tracking-widest text-mimic-violet mb-1">
                                    Learn &amp; Practice
                                </div>
                                <h1 className="text-2xl md:text-3xl font-bold text-white">Choose Topic</h1>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {CORE_SUBJECTS.map((subject) => (
                                    <TopicCard
                                        key={subject.id}
                                        title={subject.title}
                                        sub={subject.sub}
                                        tag={subject.tag}
                                        onSelect={handleSelectTopic}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeView === 'explore' && <ExploreView onSelectTopic={handleSelectTopic} />}

                    {activeView === 'session' && (
                        <SessionView
                            key={activeTopic || 'empty'}
                            activeTopic={activeTopic}
                            mode={sessionMode}
                            setMode={setSessionMode}
                            onNavigate={setActiveView}
                        />
                    )}

                    {activeView === 'profile' && (
                        <ProfileView defaultMode={sessionMode} setDefaultMode={setSessionMode} />
                    )}
                </div>
            </main>
        </div>
    );
}