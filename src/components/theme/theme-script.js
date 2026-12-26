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

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
