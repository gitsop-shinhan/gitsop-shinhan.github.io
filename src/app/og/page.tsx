import RedirectTo from '@/app/RedirectTo';
import { DASHBOARD_PATH } from '@/demo/team';

export default function OgRedirectPage() {
  return <RedirectTo path={DASHBOARD_PATH} />;
}
