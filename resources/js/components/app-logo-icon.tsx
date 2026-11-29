import { SVGAttributes } from 'react';

/** Budgy mark: a dot and a rounded stroke, drawn to match public/images/icon.png. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
            <ellipse cx="23" cy="28" rx="13" ry="14" fill="currentColor" />
            <path d="M74 26 L46 74" stroke="currentColor" strokeWidth="22" strokeLinecap="round" fill="none" />
        </svg>
    );
}
