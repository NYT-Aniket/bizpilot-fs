import './globals.css';
export const metadata = {
  title: { default: 'BizPilot | Business Operations', template: '%s | BizPilot' },
  description: 'A secure workspace for business operations, approvals and workflows.',
  applicationName: 'BizPilot',
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

