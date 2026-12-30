import { useEffect, useState } from "react";

// Carregamento real: cada imagem (e a fonte) conta quando termina de baixar
// e decodificar. As chegadas entram em fila para o olho acompanhar cada uma.
export default function useLoad(srcs, step = 130) {
  const [arrived, setArrived] = useState([]);
  useEffect(() => {
    let alive = true;
    const queue = [];
    let shown = 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const push = (i) => alive && queue.push(i);
    // Três por vez: numa rede lenta elas chegam em ritmo, não todas no fim.
    let next = 0;
    const load = () => {
      if (!alive || next >= srcs.length) return;
      const i = next++;
      const img = new Image();
      img.src = srcs[i];
      const done = () => {
        push(i);
        load();
      };
      img.decode().then(done, done);
    };
    load();
    load();
    load();
    // Rede muito lenta: depois de 6s a hero abre com o que houver.
    const cap = setTimeout(() => {
      srcs.forEach((_, i) => push(i));
    }, 6000);
    const tick = setInterval(
      () => {
        if (!queue.length) return;
        const i = queue.shift();
        setArrived((a) => (a.includes(i) ? a : [...a, i]));
        shown += 1;
        if (shown >= srcs.length * 2) clearInterval(tick);
      },
      calm ? 0 : step,
    );
    return () => {
      alive = false;
      clearTimeout(cap);
      clearInterval(tick);
    };
  }, []);
  return {
    arrived,
    progress: arrived.length / srcs.length,
    ready: arrived.length >= srcs.length,
  };
}
