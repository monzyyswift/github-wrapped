import { animate, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';

interface AnimatedCounterProps {
    value: number;
    duration?: number;
    className?: string;
    suffix?: string;
}

export default function AnimatedCounter({
    value,
    duration = 1.1,
    className = '',
    suffix = '',
}: AnimatedCounterProps) {
    const motionValue = useMotionValue(0);
    const rounded = useTransform(motionValue, (latest) =>
        Math.round(latest).toLocaleString('id-ID'),
    );
    const [display, setDisplay] = useState('0');

    useEffect(() => {
        const unsubscribe = rounded.on('change', (latest) => {
            setDisplay(latest);
        });

        const controls = animate(motionValue, value, {
            duration,
            ease: [0.22, 1, 0.36, 1],
        });

        return () => {
            controls.stop();
            unsubscribe();
        };
    }, [value, duration, motionValue, rounded]);

    return (
        <span className={className}>
            {display}
            {suffix}
        </span>
    );
}
