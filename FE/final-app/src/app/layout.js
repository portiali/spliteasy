import { ApolloProvider } from '@apollo/client';
import client from './apollo/client';
import './globals.css';
import Providers from "./Providers";

export const metadata = {
  title: 'SplitPay',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.jsdelivr.net/npm/qrcodejs/qrcode.min.js"></script>
        {/* Other head elements */}
      </head>
      <body className="bg-purple-50 min-h-screen">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}