import type { Preview } from '@storybook/nextjs';
import React from 'react';
import { NextIntlClientProvider } from 'next-intl';
import localFont from 'next/font/local';
import enMessages from '../messages/en.json';
import '../src/app/globals.css';

const jetbrainsMono = localFont({
  src: '../src/fonts/JetBrainsMono-VariableFont_wght.ttf',
  display: 'swap',
  weight: '100 800',
  style: 'normal',
  variable: '--font-family-code',
});

const preview: Preview = {
  decorators: [
    (Story) =>
      React.createElement(
        NextIntlClientProvider,
        { locale: 'en', messages: enMessages },
        React.createElement('div', { className: jetbrainsMono.variable }, React.createElement(Story)),
      ),
  ],
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
