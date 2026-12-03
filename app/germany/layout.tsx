import { ReactNode } from 'react'
import Script from 'next/script'

export const dynamic = 'force-dynamic'

export default function GermanyLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* OpenAI Ads pixel for the Germany campaign pages (/germany and /germany/*) */}
      <Script id="openai-ads-pixel-germany" strategy="afterInteractive">
        {`!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f)}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"XR62pcYPCyTh8FyRJzYCgA",debug:true});`}
      </Script>
      {children}
    </>
  )
}
