import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { sitePath } from '@/lib/utils/site-path';
import styles from './stats-character.module.css';

const assets = sitePath('/assets/images/my-forest/');
const sequence = ['idle', 'sparkle', 'cheer', 'idle', 'sparkle', 'sleep'] as const;
// Play each GIF once at its original 40 ms frame interval.
const durationMs = { idle: 3000, sparkle: 56 * 40, cheer: 96 * 40, sleep: 96 * 40 };

export default function StatsCharacter({ paused }: { paused: boolean }) {
  const t = useTranslations('dashboard.forest');
  const [step, setStep] = useState(0);
  const [sparkleReady, setSparkleReady] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;

    function play(index: number) {
      if (sequence[index] === 'idle') setSparkleReady(false);
      setStep(index);
      const next = (index + 1) % sequence.length;
      if (sequence[next] !== 'idle') {
        // Warm the cache before the next timed GIF starts.
        const image = new window.Image();
        image.src = `${assets}supi-${sequence[next]}.gif`;
      }
      timer = window.setTimeout(() => play(next), durationMs[sequence[index]]);
    }

    function syncPlayback() {
      window.clearTimeout(timer);
      if (!document.hidden && !reduced.matches) play(0);
      else setStep(0);
    }

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    reduced.addEventListener('change', syncPlayback);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', syncPlayback);
      reduced.removeEventListener('change', syncPlayback);
    };
  }, [paused]);

  const phase = paused ? 'idle' : sequence[step];
  const sparkling = phase === 'sparkle';
  return (
    <>
      <div className={styles.character} data-sparkling={sparkling && sparkleReady}>
        {/* Match the visible character height (~198px) despite different frame padding. */}
        <Image
          src={assets + 'supi-idle.png'}
          alt={t('characterAlt')}
          width={246}
          height={334}
          unoptimized
          loading="eager"
        />
        {sparkling && (
          <Image
            className={styles.sparkle}
            src={assets + 'supi-sparkle.gif'}
            alt=""
            width={186}
            height={235}
            unoptimized
            loading="eager"
            onLoad={() => setSparkleReady(true)}
          />
        )}
      </div>
      {(phase === 'cheer' || phase === 'sleep') && (
        <div className={styles.scene} style={{ animationDuration: `${durationMs[phase]}ms` }} aria-hidden="true">
          <Image src={`${assets}supi-${phase}.gif`} alt="" width={608} height={608} unoptimized loading="eager" />
          <p className={styles.caption}>
            {phase === 'cheer' ? <>{t('congratulations')}<br />{t('commitMilestone')}</> : t('goodnight')}
          </p>
        </div>
      )}
    </>
  );
}
