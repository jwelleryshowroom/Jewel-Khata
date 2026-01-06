import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
    return useContext(ThemeContext);
};

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        // Check local storage or system preference
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) return savedTheme;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    useEffect(() => {
        localStorage.setItem('theme', theme);
        const root = document.documentElement;

        // Sync both Class and Attribute to ensure blocking script doesn't override React state
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            root.setAttribute('data-theme', 'dark');
            document.querySelector('meta[name="theme-color"]').setAttribute('content', '#0f172a');
        } else {
            document.body.classList.remove('dark-mode');
            root.setAttribute('data-theme', 'light'); // Explicitly set light to override potential "dark" from blocking script
            document.querySelector('meta[name="theme-color"]').setAttribute('content', '#F5F5F7');
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
