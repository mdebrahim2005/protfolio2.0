"use client";

// The site is dark until the visitor picks the light theme. Runs before the first paint,
// so somebody who picked it never sees a dark flash.
const script = `(function(){
  var saved=null;
  try{saved=localStorage.getItem("theme")}catch(e){}
  document.documentElement.setAttribute("data-theme",saved==="light"?"light":"dark");
})()`;

// Only the server's copy runs. React warns about a runnable script that it renders in
// the browser, so there the type is plain text (see "Preventing Flash" in the Next.js docs).
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
