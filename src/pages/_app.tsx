import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { store } from "@/store/store";
import { Provider } from "react-redux";
import { Manrope } from "next/font/google";

const geistManrope = Manrope({
  variable: "--font-geist-manrope",
  subsets: ["latin"],
});

export default function App({ Component, pageProps }: AppProps) {

  return (
    <div className={geistManrope.className}>
      <Provider store={store}>
        <Component {...pageProps} />
      </Provider>
    </div>
  )
}
