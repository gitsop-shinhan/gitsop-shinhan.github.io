import { redirect } from 'next/navigation';
import { DASHBOARD_PATH } from '@/demo/team';

export default function OgRedirectPage() {
  redirect(DASHBOARD_PATH);
}
