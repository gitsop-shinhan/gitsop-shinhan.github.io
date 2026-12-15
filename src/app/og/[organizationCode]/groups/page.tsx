import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import GroupsPageContent from './_components/GroupsPageContent';

export default async function RepositoriesPage() {
  const [locale, messages] = await Promise.all([
    getLocale(),
    getMessages(),
  ]);

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <GroupsPageContent />
    </NextIntlClientProvider>
  );
}
