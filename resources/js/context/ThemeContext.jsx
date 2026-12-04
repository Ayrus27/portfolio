import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
    theme: 'light',
    toggleTheme: () => {},
});

function resolveInitialTheme() {
    if (typeof document !== 'undefined' && document.documentElement.dataset.theme) {
        return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    }

    return 'light';
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(resolveInitialTheme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try {
            localStorage.setItem('ayrusdev-theme', theme);
        } catch {
            // Storage may be blocked in strict privacy contexts.
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}
