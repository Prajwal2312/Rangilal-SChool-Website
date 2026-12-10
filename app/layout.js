import Shell from '@/components/Shell';
import './globals.css';

export const metadata = {
  title: 'Shree Rangilal Secondary School | श्री रंगीलाल माध्यमिक विद्यालय',
  description: 'Official website of Shree Rangilal Secondary School, Shivraj-11, Kapilvastu, Lumbini Province, Nepal. Established 2016 BS.',
  icons: {
    icon: '/images/crest.svg',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function Root({ children }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
