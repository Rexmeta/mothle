import {type ReactNode} from 'react';
import {Header,Footer} from '@/components/brand';
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import '../globals.css';

export default function RootLayout({children}:{children:ReactNode}) {
  return <html lang="en"><body><Header/><main id="main">{children}</main><Footer/></body></html>;
}
