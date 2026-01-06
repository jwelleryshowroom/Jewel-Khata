import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

const SmartTooltip = ({ children, text }) => {
    const [visible, setVisible] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0, placement: 'top' });
    const triggerRef = useRef(null);

    const updatePosition = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const viewportHeight = window.innerHeight;

            // Gap between element and tooltip
            const gap = 12;

            // Default: Top
            let placement = 'top';
            let top = rect.top - gap;
            let left = rect.left + rect.width / 2;

            // Intelligent Flip: If too close to top (< 60px), go Bottom
            if (rect.top < 60) {
                placement = 'bottom';
                top = rect.bottom + gap;
            }

            setPosition({ top, left, placement });
        }
    };

    const handleMouseEnter = () => {
        updatePosition();
        setVisible(true);
    };

    const handleMouseLeave = () => {
        setVisible(false);
    };

    // Update position on scroll/resize while visible
    useEffect(() => {
        if (visible) {
            window.addEventListener('scroll', updatePosition, true);
            window.addEventListener('resize', updatePosition);
        }
        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [visible]);

    return (
        <>
            <div
                ref={triggerRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className="smart-tooltip-trigger"
                style={{ display: 'inline-flex', alignItems: 'center' }}
            >
                {children}
            </div>

            {visible && createPortal(
                <div
                    className={`smart-tooltip-wrapper placement-${position.placement}`}
                    style={{
                        position: 'fixed',
                        top: position.top,
                        left: position.left,
                        transform: position.placement === 'top'
                            ? 'translate(-50%, -100%)'
                            : 'translate(-50%, 0)',
                        zIndex: 9999,
                        pointerEvents: 'none'
                    }}
                >
                    <div className="smart-tooltip-content">
                        {text}
                    </div>
                </div>,
                document.body
            )}
        </>
    );
};

export default SmartTooltip;
