import {handleTrainingApi} from './training-api.mjs';
export default {async fetch(request, env) {const url=new URL(request.url);if(url.pathname.startsWith('/api/training/')) return handleTrainingApi(request,env);return env.ASSETS.fetch(request);}};
