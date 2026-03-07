import { useEffect, useRef } from 'react';

/**
 * Animated SVG circular progress ring.
 * @param {{ score: number, size?: number }} props
 */
export default function ScoreRing({ score, size = 90 }) {
    const circleRef = useRef(null);
    const stroke = 7;
    const r = (size - stroke * 2) / 2;
    const circ = 2 * Math.PI * r;

    // Color based on score
    const color =
        score >= 70 ? 'var(--green)' :
            score >= 40 ? 'var(--amber)' :
                'var(--red)';

    useEffect(() => {
        if (!circleRef.current) return;
        const offset = circ - (score / 100) * circ;
        // Animate with requestAnimationFrame
        let start = null;
        const duration = 900;
        function step(ts) {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const animOffset = circ - (score / 100) * circ * eased;
            circleRef.current.style.strokeDashoffset = animOffset;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }, [score, circ]);

    return (
        <div className="score-ring-wrap" style={{ position: 'relative', width: size, height: size }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
                {/* Track */}
                <circle cx={size / 2} cy={size / 2} r={r}
                    fill="none" stroke="var(--border)" strokeWidth={stroke} />
                {/* Progress */}
                <circle ref={circleRef} cx={size / 2} cy={size / 2} r={r}
                    fill="none" stroke={color} strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={circ}
                    style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: 'stroke 0.3s' }}
                />
            </svg>
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
                width: '100%'
            }}>
                <div style={{ fontSize: size / 4.2, fontWeight: 800, color: color }}>{score}%</div>
            </div>
        </div>
    );
}
