import { useState, useEffect, useRef } from "react";

interface CounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  duration?: number; // duration in ms
}

export default function Counter({ target, suffix = "", prefix = "", duration = 1500 }: CounterProps) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let startTime: number | null = null;

          const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);
            
            // Ease out function
            const easeOutQuad = (t: number) => t * (2 - t);
            const currentVal = Math.floor(easeOutQuad(percentage) * target);
            
            setCount(currentVal);

            if (progress < duration) {
              requestAnimationFrame(animate);
            } else {
              setCount(target);
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [target, duration]);

  return (
    <div ref={elementRef} className="tabular-nums font-extrabold text-3xl sm:text-4xl lg:text-5xl">
      <span>{prefix}</span>
      {count}
      <span>{suffix}</span>
    </div>
  );
}
