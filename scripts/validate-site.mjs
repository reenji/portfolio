// Checks the built site in dist/: both languages, metadata, links, copy and project parity,
// the iris, the CSP and the fonts. Run `npm run build` first. Each area has its own file in
// scripts/smoke/, all reading the pages that scripts/smoke/helpers.mjs loads.
import checkCopy from './smoke/copy.mjs';
import checkFace from './smoke/face.mjs';
import checkFonts from './smoke/fonts.mjs';
import { locales, pages, slugs } from './smoke/helpers.mjs';
import checkInline from './smoke/inline.mjs';
import checkIntro from './smoke/intro.mjs';
import checkIris from './smoke/iris.mjs';
import checkLinks from './smoke/links.mjs';
import checkPages from './smoke/pages.mjs';
import checkProjects from './smoke/projects.mjs';
import checkTerminal from './smoke/terminal.mjs';

checkCopy();
checkPages();
checkIris();
checkProjects();
checkTerminal();
checkFace();
checkIntro();
const anchors = checkLinks();
checkInline();
checkFonts();

console.log(`Site smoke tests passed: ${pages.length} pages in ${locales.length} languages, ${slugs.length} projects, ${anchors} in-page anchors, the iris, the terminal's answers, the face, the opening, the CSP hash and the fonts.`);
