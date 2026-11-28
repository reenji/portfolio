// The iris on the home page, computed once per build from this repository's history, or from
// the saved snapshot where the history is missing (shallow clones, the Docker image).
import snapshot from '../data/iris.json';
import { buildIris, loadHistory } from './iris.js';

export const siteIris = buildIris(loadHistory(process.cwd(), snapshot));
