import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/auth/login-screen/index.tsx'),
  'utf8',
);

const fieldSource = readFileSync(
  join(process.cwd(), 'src/components/auth/login-screen/_components/LoginPillField.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/auth/login-screen/login-screen.module.css'),
  'utf8',
);

test('login screen wires typing and click presses into the animated water surface layer', () => {
  assert.match(screenSource, /import \{ env \} from '@\/lib\/env';/);
  assert.match(screenSource, /import type \{ DragEvent, KeyboardEvent, MouseEvent \} from 'react';/);
  assert.match(screenSource, /const isSurfaceMotionEnabled = env\.NEXT_PUBLIC_ENABLE_LOGIN_SURFACE_MOTION !== 'false';/);
  assert.match(screenSource, /const \[ripples, setRipples\] = useState/);
  assert.match(screenSource, /const \[windSweep, setWindSweep\] = useState/);
  assert.match(screenSource, /const \[pageShockwave, setPageShockwave\] = useState/);
  assert.match(screenSource, /const pageRef = useRef<HTMLDivElement \| null>\(null\);/);
  assert.match(screenSource, /const buttonRowRef = useRef<HTMLDivElement \| null>\(null\);/);
  assert.match(screenSource, /const spawnPageShockwave = \(/);
  assert.match(screenSource, /const spawnWindSweep = \(/);
  assert.match(screenSource, /const SURFACE_CLICK_IGNORE_SELECTOR = 'button, input, textarea, select, a, \[role="button"\]';/);
  assert.match(screenSource, /const handleKeyboardSurfaceMotion = \(/);
  assert.match(screenSource, /const handlePageShockwaveClick = \(/);
  assert.match(screenSource, /event\.clientX/);
  assert.match(screenSource, /event\.clientY/);
  assert.match(screenSource, /event\.target instanceof Element && event\.target\.closest\(SURFACE_CLICK_IGNORE_SELECTOR\)/);
  assert.match(screenSource, /buttonRowRef\.current\.getBoundingClientRect\(\)/);
  assert.match(screenSource, /pageRef\.current\.getBoundingClientRect\(\)/);
  assert.match(screenSource, /const rippleRadiusPx = 500;/);
  assert.match(screenSource, /Math\.random\(\) \* Math\.PI \* 2/);
  assert.match(screenSource, /Math\.sqrt\(Math\.random\(\)\) \* rippleRadiusPx/);
  assert.match(screenSource, /ref=\{pageRef\}/);
  assert.match(screenSource, /ref=\{buttonRowRef\}/);
  assert.match(screenSource, /onMouseDown=\{isSurfaceMotionEnabled \? handlePageShockwaveClick : undefined\}/);
  assert.match(screenSource, /className=\{styles\.inputMotionLayer\}/);
  assert.match(screenSource, /className=\{styles\.pageWindLayer\}/);
  assert.match(screenSource, /className=\{styles\.pageShockwaveLayer\}/);
  assert.match(screenSource, /isSurfaceMotionEnabled \? handleKeyboardSurfaceMotion : undefined/);
  assert.match(screenSource, /isSurfaceMotionEnabled \? \(/);
  assert.match(screenSource, /className=\{styles\.inputRipple\}/);
  assert.match(screenSource, /className=\{styles\.pageWindSweep\}/);
  assert.match(screenSource, /top: `\$\{windSweep\.y\}%`/);
  assert.match(screenSource, /className=\{styles\.pageShockwave\}/);
});

test('login pill fields allow the login screen to observe keyboard input events', () => {
  assert.match(fieldSource, /KeyboardEvent/);
  assert.match(fieldSource, /onKeyDown\?: \(event: KeyboardEvent<HTMLInputElement>\) => void;/);
  assert.match(fieldSource, /onKeyDown,/);
  assert.match(fieldSource, /onKeyDown,\s*\n\s*};/);
});

test('login screen css defines Chrome 100-safe ripple and wind animations', () => {
  assert.match(cssSource, /\.inputMotionLayer \{/);
  assert.match(cssSource, /\.inputRipple \{/);
  assert.match(cssSource, /\.pageWindLayer \{/);
  assert.match(cssSource, /\.pageWindSweep \{/);
  assert.match(cssSource, /\.pageShockwaveLayer \{/);
  assert.match(cssSource, /\.pageShockwave \{/);
  assert.match(cssSource, /@keyframes rippleExpand/);
  assert.match(cssSource, /@keyframes windSweepPass/);
  assert.match(cssSource, /@keyframes pageShockwaveExpand/);
});

test('login env exposes a public flag for enabling the login surface motion', () => {
  const envSource = readFileSync(
    join(process.cwd(), 'src/lib/env.ts'),
    'utf8',
  );

  assert.match(envSource, /NEXT_PUBLIC_ENABLE_LOGIN_SURFACE_MOTION:/);
  assert.match(envSource, /process\.env\.NEXT_PUBLIC_ENABLE_LOGIN_SURFACE_MOTION \|\| 'true'/);
});
