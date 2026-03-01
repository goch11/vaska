import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
}

export function StarBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize stars - menos estrellas, más grandes, movimiento más lento
    const starCount = 20;
    starsRef.current = Array.from({ length: starCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: [10, 15, 20][Math.floor(Math.random() * 3)],
      opacity: 0.3 + Math.random() * 0.3,
      speed: 0.1 + Math.random() * 0.1, // Movimiento muy lento
    }));

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      starsRef.current.forEach((star) => {
        // Move star upward
        star.y -= star.speed;

        // Reset star to bottom when it goes off top
        if (star.y < -star.size) {
          star.y = canvas.height + star.size;
          star.x = Math.random() * canvas.width;
        }

        // Draw star (outline only, no fill)
        ctx.save();
        ctx.globalAlpha = star.opacity;
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 1.5;
        ctx.beginPath();

        // Draw 5-pointed star
        const spikes = 5;
        const outerRadius = star.size / 2;
        const innerRadius = outerRadius * 0.4;
        let rot = Math.PI / 2 * 3;
        let x = star.x;
        let y = star.y;
        const step = Math.PI / spikes;

        ctx.moveTo(star.x, star.y - outerRadius);
        for (let i = 0; i < spikes; i++) {
          x = star.x + Math.cos(rot) * outerRadius;
          y = star.y + Math.sin(rot) * outerRadius;
          ctx.lineTo(x, y);
          rot += step;

          x = star.x + Math.cos(rot) * innerRadius;
          y = star.y + Math.sin(rot) * innerRadius;
          ctx.lineTo(x, y);
          rot += step;
        }
        ctx.lineTo(star.x, star.y - outerRadius);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{
        zIndex: 0,
        background: 'transparent',
      }}
    />
  );
}
