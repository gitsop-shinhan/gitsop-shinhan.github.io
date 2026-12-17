'use client';

import { sitePath } from '@/lib/utils/site-path';
import { useRef, useState } from 'react';
import type { DragEvent, KeyboardEvent, MouseEvent } from 'react';
import Image from 'next/image';
import { Form } from 'antd';
import { env } from '@/lib/env';
import LoginAuthButton from './_components/LoginAuthButton';
import LoginPillField from './_components/LoginPillField';
import styles from './login-screen.module.css';

export interface LoginScreenProps {
  labels: {
    idPlaceholder: string;
    passwordPlaceholder: string;
    login: string;
    footerText: string;
  };
  pending?: boolean;
  error?: string;
  onEdit?: () => void;
  onLogin: (id: string, password: string) => void;
}

const RIPPLE_OFFSETS = [-16, -8, 0, 9, 17];
const RIPPLE_HEIGHTS = [42, 46, 40, 48, 44];
const SURFACE_CLICK_IGNORE_SELECTOR = 'button, input, textarea, select, a, [role="button"]';

type SurfaceRipple = {
  id: number;
  x: number;
  y: number;
};

type PageShockwave = {
  key: number;
  x: number;
  y: number;
};

function isSurfaceTypingKey(key: string) {
  return key.length === 1 || key === 'Backspace' || key === 'Delete';
}

export default function LoginScreen({
  labels, pending = false, error, onEdit, onLogin,
}: LoginScreenProps) {
  const isSurfaceMotionEnabled = env.NEXT_PUBLIC_ENABLE_LOGIN_SURFACE_MOTION !== 'false';
  const pageRef = useRef<HTMLDivElement | null>(null);
  const buttonRowRef = useRef<HTMLDivElement | null>(null);
  const [form] = Form.useForm<{ id: string; password: string }>();
  const id = Form.useWatch('id', form);
  const password = Form.useWatch('password', form);
  const isAuthReady = Boolean(id && password);
  const [ripples, setRipples] = useState<SurfaceRipple[]>([]);
  const [pageShockwave, setPageShockwave] = useState<PageShockwave | null>(null);
  const rippleIdRef = useRef(0);

  const spawnRipple = (x: number, y: number) => {
    const ripple = { id: ++rippleIdRef.current, x, y };
    setRipples((current) => [...current.slice(-6), ripple]);
  };

  const spawnPageShockwave = (x: number, y: number) => {
    setPageShockwave((currentShockwave) => ({
      key: (currentShockwave?.key ?? 0) + 1,
      x,
      y,
    }));
  };

  const handleKeyboardSurfaceMotion = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || !isSurfaceTypingKey(event.key)) return;
    if (!pageRef.current) return;
    if (!buttonRowRef.current) return;

    const anchorRect = buttonRowRef.current.getBoundingClientRect();
    const pageRect = pageRef.current.getBoundingClientRect();
    const rippleIndex = rippleIdRef.current % RIPPLE_OFFSETS.length;
    const rippleRadiusPx = 500;
    const randomAngle = Math.random() * Math.PI * 2;
    const randomDistance = Math.sqrt(Math.random()) * rippleRadiusPx;
    const randomX = Math.cos(randomAngle) * randomDistance;
    const randomY = Math.sin(randomAngle) * randomDistance;
    const anchorCenterX = anchorRect.left + (anchorRect.width / 2);
    const anchorCenterY = anchorRect.top + (anchorRect.height / 2);
    const clampedX = Math.min(
      Math.max(anchorCenterX + randomX, pageRect.left + 24),
      pageRect.right - 24,
    );
    const clampedY = Math.min(
      Math.max(anchorCenterY + randomY, pageRect.top + 24),
      pageRect.bottom - 24,
    );
    const x = ((clampedX - pageRect.left) / pageRect.width) * 100;
    const y = (
      (clampedY - pageRect.top) / pageRect.height
    ) * 100 + (RIPPLE_HEIGHTS[rippleIndex] - 44) * 0.18;

    spawnRipple(x + RIPPLE_OFFSETS[rippleIndex] * 0.06, y);
  };

  const handlePageShockwaveClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (!pageRef.current) return;
    if (event.target instanceof Element && event.target.closest(SURFACE_CLICK_IGNORE_SELECTOR)) return;

    const pageRect = pageRef.current.getBoundingClientRect();
    const x = ((event.clientX - pageRect.left) / pageRect.width) * 100;
    const y = ((event.clientY - pageRect.top) / pageRect.height) * 100;

    spawnPageShockwave(x, y);
  };

  const handleImageDragStart = (event: DragEvent<HTMLDivElement>) => {
    if (!(event.target instanceof HTMLElement)) return;
    if (!event.target.closest('img')) return;

    event.preventDefault();
  };

  return (
    <div
      ref={pageRef}
      className={styles.page}
      data-surface-motion={isSurfaceMotionEnabled}
      onMouseDown={isSurfaceMotionEnabled ? handlePageShockwaveClick : undefined}
      onDragStart={handleImageDragStart}
    >
      <Image
        src={sitePath('/assets/images/login/glow.svg')}
        alt=""
        width={1976}
        height={1941}
        priority
        className={styles.backgroundGlow}
      />
      {isSurfaceMotionEnabled ? (
        <>
          <div className={styles.inputMotionLayer} aria-hidden="true">
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                className={styles.inputRipple}
                onAnimationEnd={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))}
                style={{
                  left: `${ripple.x}%`,
                  top: `${ripple.y}%`,
                }}
              />
            ))}
          </div>
          <div className={styles.pageShockwaveLayer} aria-hidden="true">
            {pageShockwave ? (
              <span
                key={pageShockwave.key}
                className={styles.pageShockwave}
                onAnimationEnd={() => setPageShockwave(null)}
                style={{
                  left: `${pageShockwave.x}%`,
                  top: `${pageShockwave.y}%`,
                }}
              />
            ) : null}
          </div>
        </>
      ) : null}

      <div className={styles.stage}>
        <div className={styles.logoWrap}>
          <Image
            src={sitePath('/assets/images/login/gitsop.svg')}
            alt="GitSOP"
            width={468}
            height={110}
            priority
            className={styles.logo}
          />
        </div>

        <Form
          form={form}
          name="login"
          autoComplete="off"
          layout="vertical"
          className={styles.form}
          onValuesChange={onEdit}
          onFinish={values => onLogin(values.id, values.password)}
        >
          <LoginPillField
            name="id"
            placeholder={labels.idPlaceholder}
            disabled={pending}
            autoComplete="username"
            onKeyDown={isSurfaceMotionEnabled ? handleKeyboardSurfaceMotion : undefined}
          />
          <div className={styles.passwordField}>
            <LoginPillField
              name="password"
              placeholder={labels.passwordPlaceholder}
              disabled={pending}
              password
              autoComplete="current-password"
              onKeyDown={isSurfaceMotionEnabled ? handleKeyboardSurfaceMotion : undefined}
            />
            {error && <div role="alert" className={styles.error}>{error}</div>}
          </div>

          <div ref={buttonRowRef} className={styles.buttonRow}>
            <LoginAuthButton htmlType="submit" disabled={!isAuthReady || pending}>
              {labels.login}
            </LoginAuthButton>
          </div>
        </Form>
      </div>

      <footer className={styles.platformFooter}>
        <Image src={sitePath('/assets/images/login/shinhan-bank.svg')} alt="Shinhan Bank" width={141} height={22} />
        {labels.footerText}
      </footer>
    </div>
  );
}
