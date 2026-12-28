"use client";

// Runs before the first paint, so a dark-mode visitor never sees a light flash.
// Order: saved choice, then the system setting. Until the visitor picks a theme,
// it also follows system changes live.
const script = `(function(){
  var root=document.documentElement;
  var system=matchMedia("(prefers-color-scheme: dark)");
  function apply(){
    var saved=null;
    try{saved=localStorage.getItem("theme")}catch(e){}
    var valid=saved==="dark"||saved==="light";
    root.setAttribute("data-theme",valid?saved:(system.matches?"dark":"light"));
  }
  apply();
  system.addEventListener("change",apply);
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
