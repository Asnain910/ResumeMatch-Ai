import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

export default function Header() {
    const [isLight, setIsLight] = useState(
        localStorage.getItem('theme') === 'light'
    );

    useEffect(() => {
        if (isLight) {
            document.documentElement.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.classList.remove('light-theme');
            localStorage.setItem('theme', 'dark');
        }
    }, [isLight]);

    return (
        <nav className="nav">
            <div className="nav-inner">
                <NavLink to="/" className="nav-logo">
                    <span className="gradient-text">⚡ ResumeMatch</span>
                </NavLink>
                <div className="nav-links">
                    <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Upload</NavLink>
                    <NavLink to="/jobs" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Jobs</NavLink>
                    <button
                        onClick={() => setIsLight(!isLight)}
                        className="nav-link"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', marginLeft: 10 }}
                        title={`Switch to ${isLight ? 'Dark' : 'Light'} Mode`}
                    >
                        {isLight ? '🌙' : '☀️'}
                    </button>
                </div>
            </div>
        </nav>
    );
}
