/**
 * Decides before the first paint whether the hero film plays with the scroll or the hero stays still: adds wc-motion
 * (or wc-static for reduced motion) to <html>. If the film code has not started 1.5 s after the page has loaded, the
 * still hero is used so nothing waits on a script that never came.
 */
const SNIPPET = `(function(d,w){var c=d.documentElement.classList,r=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;c.add(r?'wc-static':'wc-motion');w.addEventListener('load',function(){w.setTimeout(function(){if(!w.wcFilm){c.remove('wc-motion');c.add('wc-static')}},1500)});})(document,window);`;

export default function FilmMode() {
  return <script dangerouslySetInnerHTML={{ __html: SNIPPET }} />;
}
