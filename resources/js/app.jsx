import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GithubActivitySection } from './components/GithubActivitySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PortfolioSection } from './components/PortfolioSection';
import { Snackbar } from './components/Snackbar';
import { SpotifySection } from './components/SpotifySection';
import { ThemeProvider } from './context/ThemeContext';

function readInitialData() {
    const element = document.getElementById('ayrusdev-initial-data');
    if (!element) {
        return {};
    }

    try {
        return JSON.parse(element.textContent || '{}');
    } catch {
        return {};
    }
}

function PortfolioApp({ data }) {
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        if (!notification) {
            return undefined;
        }
        const timer = setTimeout(() => setNotification(null), 5500);
        return () => clearTimeout(timer);
    }, [notification]);

    return (
        <div className="flex min-h-dvh flex-col">
            <Header social={data.social} />

            <main id="main-content" tabIndex={-1} className="flex-1">
                <HeroSection owner={data.owner} social={data.social} />
                <GithubActivitySection social={data.social} />
                <AboutSection
                    owner={data.owner}
                    education={data.education || []}
                    experience={data.experience || []}
                    stats={data.stats || { projects_count: 0, certificates_count: 0, achievements_count: 0 }}
                    social={data.social}
                />
                <SpotifySection spotify={data.spotify} />
                <PortfolioSection
                    projects={data.projects || []}
                    certificates={data.certificates || []}
                    achievements={data.achievements || []}
                    techStack={data.tech_stack || []}
                />
                <ContactSection
                    social={data.social}
                    initialComments={data.comments}
                    onNotify={setNotification}
                />
            </main>

            <Footer owner={data.owner} social={data.social} />
            <Snackbar notification={notification} onDismiss={() => setNotification(null)} />
        </div>
    );
}

const rootElement = document.getElementById('app');
if (rootElement) {
    const initialData = readInitialData();
    createRoot(rootElement).render(
        <StrictMode>
            <ThemeProvider>
                <MotionConfig reducedMotion="user">
                    <PortfolioApp data={initialData} />
                </MotionConfig>
            </ThemeProvider>
        </StrictMode>,
    );
}
