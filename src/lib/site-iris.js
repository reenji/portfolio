// The iris on the home page, computed once per build from this repository's history, or from
// the saved snapshot where the history is missing (shallow clones, the Docker image). The
// history itself is exported too, for the numbers and the weekly chart built from it.
import snapshot from '../data/iris.json';
import { buildIris, loadHistory } from './iris.js';

export const siteHistory = loadHistory(process.cwd(), snapshot);
export const siteIris = buildIris(siteHistory);
