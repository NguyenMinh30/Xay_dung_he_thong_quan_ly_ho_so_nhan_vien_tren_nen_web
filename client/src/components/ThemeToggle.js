import { useEffect, useState } from 'react';

function getInitialTheme() {
    const savedTheme = localStorage.getItem('hnt-theme');

    if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
}

export default function ThemeToggle({ className = '' }) {
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {
        document.documentElement.setAttribute(
            'data-theme',
            theme
        );

        localStorage.setItem('hnt-theme', theme);
    }, [theme]);

    function toggleTheme() {
        setTheme((currentTheme) =>
            currentTheme === 'dark' ? 'light' : 'dark'
        );
    }

    const isDark = theme === 'dark';

    return (
        <button
            type="button"
            className={`theme-toggle ${className}`.trim()}
            onClick={toggleTheme}
            aria-label={
                isDark
                    ? 'Chuyển sang chế độ sáng'
                    : 'Chuyển sang chế độ tối'
            }
            title={
                isDark
                    ? 'Chuyển sang chế độ sáng'
                    : 'Chuyển sang chế độ tối'
            }
        >
            <span className="theme-toggle-icon" aria-hidden="true">
                {isDark ? '☀' : '☾'}
            </span>

            <span className="theme-toggle-text">
                {isDark ? 'Sáng' : 'Tối'}
            </span>
        </button>
    );
}